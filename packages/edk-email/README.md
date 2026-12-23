# edk-email

Modules:

- `edk.email.effects`
- `edk.email.types`
- `edk.email.errors`
- `edk.email.address`
- `edk.email.message`
- `edk.email.smtp`
- `edk.email.provider`
- `edk.email.pure.rfc5322`
- `edk.email.pure.mime`
- `edk.email.pure.address_parse`
- `edk.email.mocks.mailbox`
- `edk.email.tools.mail`

`provider.send` and `provider.read` perform package-owned `EdkEmail::send` and
`EdkEmail::read` actions. They validate checked account evidence plus draft or
mailbox-query data before requesting those actions; invalid source data raises
`Error<EmailError>` instead of reaching the action boundary. No default SMTP,
provider, or delivery handler is published in this slice.

`EdkEmail::send<A>` retains the recipient type. The account remains request
payload data. Package installation grants no account access.

The package depends only on public standard APIs. Applications supply the
SMTP or provider handler and its permissions. Only a handler that actually
uses HTTP needs a separate HTTP client dependency.

`edk.email.package_smoke` now covers valid/invalid addresses, checked account
evidence, pure draft construction, whole-draft validation, draft idempotency
field validation and propagation, required-header validation, safe header name/value/subject checks,
CR/LF address rejection, conservative domain-label/local-part rejection, MIME
text/html helpers, mailbox query limit/token validation, checked SMTP/provider
endpoint evidence, and deterministic mock mailbox filtering/receipt helpers.
Recipient APIs now use capability evidence: `EmailDraft<A ~
DeliverableAddress>` carries recipient evidence through `to` / `cc` / `bcc`,
and `draft(...)`, `draft_to_one(...)`, `with_cc(...)`, `with_bcc(...)`, MIME
helpers, receipts, `send(...)`, and the source-bodied tool wrappers preserve
the same `A`.

Email accounts, provider endpoints, and headers now use nominal evidence:
`EmailAccountSpec` / `ProviderEndpointSpec` / `EmailHeaderSpec<N>` are raw
shapes, while `EmailAccount`, `ProviderEndpoint`, and
`EmailHeader<N ~ UserSettableEmailHeader>` are checked evidence values.
`EmailHeader<N ~ UserSettableEmailHeader>` carries the checked header-name
evidence type, `UserEmailHeader` is the production draft/header storage alias,
`EmailHeaderName` and `EmailHeaderValue` are produced by checked constructors,
and `header<N ~ UserSettableEmailHeader>(...)` accepts only evidence values.
Public accessors expose header evidence as text through
`email_header_name_value(...)` and `email_header_value_text(...)`. `email_account(...)`,
`provider_endpoint(...)`, and `parse_header(...)` reject invalid inputs instead
of constructing fake fallback evidence.
Address and authority-token validation is intentionally conservative: it
rejects whitespace/control injection, obvious mailbox/header separators, missing
domain dots, empty local/domain dot segments, domain labels with
leading/trailing hyphens, and unsafe provider/SMTP host labels. Pure
`draft_email` tool delegation is covered by source fixtures rather than by the
executable package smoke entry, because tools are model-callable boundaries and
are not ordinary runtime call targets.
The fixture `tests/fixtures/positive/edk_email_pure_surface` mirrors that pure
surface for downstream package-style consumption. On CLI 0.38.1, checking
and running this package directly works. The downstream fixture is blocked
during dependency resolution because model tool schema generation cannot
encode a generic recipient parameter or an applied nominal header type.

Send replay/idempotency metadata remains blocked separately from the draft data
field; see `tests/blocked/edk-email-send-replay-metadata.txt`.
