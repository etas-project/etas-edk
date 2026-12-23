module edk.json.serializer;

import std.json.{JsonValue, stringify as json_stringify};
import std.text.join;
import edk.json.types.JsonDocument;
import edk.json.arena.node;

// A string contains no non-finite numbers, so JSON encoding cannot fail.
flow quote(value: string) -> string ![] {
    return json_stringify(JsonValue::String(value)).unwrap();
}

flow stringify_node(document: JsonDocument, id: i32) -> string ![Error<IndexError>] {
    let item = node(document, id);
    if item.kind == "null" || item.kind == "number" || item.kind == "bool" {
        return item.text;
    }
    if item.kind == "string" {
        return quote(item.text);
    }
    var pieces: Array<string> = [];
    if item.kind == "array" {
        for child_id in item.children {
            pieces = pieces.push(stringify_node(document, child_id));
        }
        return "[" + join(pieces, ",") + "]";
    }
    if item.kind == "object" {
        for child_id in item.children {
            let child = node(document, child_id);
            pieces = pieces.push(quote(child.key) + ":" + stringify_node(document, child_id));
        }
        return "{" + join(pieces, ",") + "}";
    }
    return "";
}

public flow stringify(document: JsonDocument) -> string ![Error<IndexError>] {
    return stringify_node(document, document.root);
}
