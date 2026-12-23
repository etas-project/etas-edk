module edk.email.pure.rfc5322;

import std.text.{contains, join, trim};
import edk.email.address.email_address_value;
import edk.email.types.{DeliverableAddress, EmailAddress, EmailDraft};

public flow has_required_headers<A ~ DeliverableAddress>(draft: EmailDraft<A>) -> bool ![] {
    return draft.subject != "" && draft.to.len() > 0;
}

public flow is_safe_header_name(name: string) -> bool ![] {
    let normalized = trim(name);
    return normalized != ""
        && !contains(normalized, ":")
        && !contains(normalized, " ")
        && !contains(normalized, "\t")
        && !contains(normalized, "\n")
        && !contains(normalized, "\r")
        && !contains(normalized, "(")
        && !contains(normalized, ")")
        && !contains(normalized, "<")
        && !contains(normalized, ">")
        && !contains(normalized, "@")
        && !contains(normalized, ",")
        && !contains(normalized, ";")
        && !contains(normalized, "\\")
        && !contains(normalized, "/")
        && !contains(normalized, "[")
        && !contains(normalized, "]")
        && !contains(normalized, "?")
        && !contains(normalized, "=");
}

public flow is_safe_header_value(value: string) -> bool ![] {
    let normalized = trim(value);
    return !contains(normalized, "\n") && !contains(normalized, "\r");
}

public flow is_safe_display_name(value: string) -> bool ![] {
    let normalized = trim(value);
    return !contains(normalized, "\n")
        && !contains(normalized, "\r")
        && !contains(normalized, "<")
        && !contains(normalized, ">")
        && !contains(normalized, ",")
        && !contains(normalized, ";");
}

public flow has_safe_headers<A ~ DeliverableAddress>(draft: EmailDraft<A>) -> bool ![] {
    if !is_safe_header_value(draft.subject) {
        return false;
    }
    @limits([Iterations(65536)])
    for item in draft.headers {
        if !is_safe_header_name(item.name.value) || !is_safe_header_value(item.value.value) {
            return false;
        }
    }
    return true;
}

public flow format_mailbox(address: EmailAddress) -> string ![] {
    let value = email_address_value(address);
    if value.display_name == "" {
        return value.address;
    }
    let parts: Array<string> = [value.display_name, value.address];
    return join(parts, " ");
}
