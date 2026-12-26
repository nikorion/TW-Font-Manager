/*\
title: $:/plugins/nikorion/font-manager/modules/font-info.js
type: application/javascript
module-type: library

Reads the licence and the copyright notice that a font file carries in its
`name` table, so that they travel with the font tiddler (fields `licence`,
`licence-url`, `copyright`). What the file does not say is left out: a missing
field means "not stated", never "free to use".

`name` table: https://learn.microsoft.com/typography/opentype/spec/name
\*/

"use strict";

const COPYRIGHT = 0,
	LICENCE = 13,
	LICENCE_URL = 14,
	ENGLISH_US = 0x409,
	OFL_URL = "https://openfontlicense.org/";

// Known licences, recognised in any of the three strings
const KNOWN = [
	{pattern: /SIL Open Font Licen[sc]e|scripts\.sil\.org\/OFL|openfontlicense\.org/i, name: "SIL OFL 1.1", url: OFL_URL},
	{pattern: /Apache Licen[sc]e|Apache 2|apache\.org\/licenses\/LICENSE-2/i, name: "Apache 2.0", url: "https://www.apache.org/licenses/LICENSE-2.0"},
	{pattern: /creativecommons\.org\/publicdomain\/zero/i, name: "CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/"},
	{pattern: /creativecommons\.org\/licenses\/by-sa\/3\.0/i, name: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0/"},
	{pattern: /creativecommons\.org\/licenses\/by-sa\/4\.0/i, name: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/"}
];

function tagAt(view, offset) {
	return String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
}

function viewOf(bytes) {
	return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

// The `name` table of a TTF or OTF file, or null
function nameTableOfSfnt(bytes) {
	const view = viewOf(bytes),
		count = view.getUint16(4);
	for(let i = 0; i < count; i++) {
		const record = 12 + i * 16;
		if(tagAt(view, record) === "name") {
			const offset = view.getUint32(record + 8);
			return bytes.subarray(offset, offset + view.getUint32(record + 12));
		}
	}
	return null;
}

// The `name` table of a WOFF (version 1) file: each table is deflated on its own
function nameTableOfWoff(bytes) {
	const view = viewOf(bytes),
		count = view.getUint16(12);
	for(let i = 0; i < count; i++) {
		const record = 44 + i * 20;
		if(tagAt(view, record) === "name") {
			const offset = view.getUint32(record + 4),
				packedLength = view.getUint32(record + 8),
				packed = bytes.subarray(offset, offset + packedLength);
			if(packedLength === view.getUint32(record + 12)) {
				return Promise.resolve(packed);
			}
			return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate")))
				.arrayBuffer().then(function(buffer) {
					return new Uint8Array(buffer);
				});
		}
	}
	return Promise.resolve(null);
}

function readStrings(table) {
	const strings = {};
	if(!table) {
		return strings;
	}
	const view = viewOf(table),
		count = view.getUint16(2),
		storage = view.getUint16(4);
	for(let i = 0; i < count; i++) {
		const record = 6 + i * 12,
			platform = view.getUint16(record),
			language = view.getUint16(record + 4),
			id = view.getUint16(record + 6);
		if([COPYRIGHT, LICENCE, LICENCE_URL].indexOf(id) === -1) {
			continue;
		}
		const start = storage + view.getUint16(record + 10),
			raw = table.subarray(start, start + view.getUint16(record + 8)),
			text = new TextDecoder(platform === 1 ? "macintosh" : "utf-16be").decode(raw).replace(/\s+/g, " ").trim();
		// English (platform 3) wins over whatever came first
		if(text && (!strings[id] || (platform === 3 && language === ENGLISH_US))) {
			strings[id] = text;
		}
	}
	return strings;
}

function toFields(strings) {
	const fields = {},
		all = [strings[COPYRIGHT], strings[LICENCE], strings[LICENCE_URL]].join(" "),
		known = KNOWN.find(function(licence) {
			return licence.pattern.test(all);
		}),
		url = strings[LICENCE_URL];
	if(known) {
		fields.licence = known.name;
		fields["licence-url"] = known.url;
	} else {
		if(strings[LICENCE]) {
			fields.licence = strings[LICENCE].length > 80 ? strings[LICENCE].slice(0, 79) + "…" : strings[LICENCE];
		}
		// Written by a stranger: only a web address may become a link
		if(url && /^https?:\/\/\S+$/i.test(url)) {
			fields["licence-url"] = url;
		}
	}
	if(strings[COPYRIGHT]) {
		fields.copyright = strings[COPYRIGHT];
	}
	return fields;
}

/*
Promise of the fields read in a font file (Uint8Array). format: "truetype",
"opentype", "woff" or "woff2"; decompress: WOFF2 decoder, used for that format
only. Never rejects: an unreadable font gives no field.
*/
exports.read = function(bytes, format, decompress) {
	return Promise.resolve().then(function() {
		if(format === "woff2") {
			return decompress(bytes).then(nameTableOfSfnt);
		}
		return format === "woff" ? nameTableOfWoff(bytes) : nameTableOfSfnt(bytes);
	}).then(function(table) {
		return toFields(readStrings(table));
	}).catch(function(error) {
		// eslint-disable-next-line no-console
		console.warn("font-manager: licence not readable (" + (error && error.message || error) + ")");
		return {};
	});
};
