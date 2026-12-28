# Search the Canadian tax directory from an AI tool

[Français](LISEZMOI.md)

For a quick lookup, give a web-enabled chat [the public index](../../../llms.txt). To run the local Model Context Protocol (MCP) server, install **Python 3.9 or newer** for the four lookup tools. The 13 calculators also require **Node.js 18 or newer**. You can use the [website calculators](../../../tools/) in a browser without installing either.

The local server uses only standard libraries and needs no account or token. It uses newline-delimited JSON-RPC over standard input and output. The implementation supports protocol version `2025-06-18`. Use a desktop or command-line MCP client that supports launching a local process. A remote URL field cannot launch this server.

1. Download [server.py](server.py) to a folder of your choice. Keep this copy for your MCP client's configuration. Its SHA-256 digest appears in the `mcp.scriptSha256` field of [the discovery file](../index.json).
2. In the client’s local MCP server configuration, register the following command, replacing the example path with the absolute path to the downloaded file. Use an absolute path to your Python 3 executable if your client cannot find it.
3. Reload the MCP client and connect to the server. Ask for the shortlist for your province or territory, year and situation. Choose one result and request its full entry.

```json
{"mcpServers":{"canadian-tax-directory":{"command":"python3","args":["/absolute/path/to/server.py"]}}}
```

The local process reads public JSON files from everycanadiantaxbreak.com by HTTPS. Search text and personal answers are never sent in a query string or request body. Requests for individual files can reveal the selected region, year or entry to the host. For fully offline use, build or unpack the complete static directory and add `"--data-root","/absolute/path/to/dist"` to the argument list. No network requests are made in that mode. Reading the catalogue does not change a return or file a claim.

## Tools

- `search` accepts optional words, a scope, a year, a situation and an exact topic. The result includes ranked titles and links. The words are matched locally against titles, synonyms and catalogue text. Use short search terms in English or a listed French synonym. Omit the query to search with filters alone. Use `kindId`, `topicId` or `periodId` from [the bilingual filter list](../filters.json). For example, `{"kindId":"refundable-credit","topicId":"housing","scope":"BC"}` finds federal and British Columbia refundable housing credits. The IDs work in either language.
- `shortlist` requires a situation and accepts a scope and year. It returns linked candidates, the total match count and the verbatim period on each result. An empty federal-only renter list does not rule out provincial help.
- `get_entry` takes one catalogue ID. It returns the versioned entry with screening questions, sources and the guide’s example. Verify those sources for a filing decision.
- `list_deadlines` can filter by calendar year and an exact entry ID. Read the relationship on each result. A date for gathering receipts differs from a filing or contribution deadline.

Use `ALL` to compare the whole directory, `CA` for federal measures only or a two-letter province/territory code for local and federal measures together. Do not include unrelated regions in a personal shortlist. A selected year includes current general guidance and applicable benefit periods as well as tax-year records. State the record’s own period. A match does not prove eligibility. Do not add examples or contribution limits into a possible refund.

Without MCP, start with [the discovery file](../index.json) or the [OpenAPI document](../openapi.json). These describe ordinary static HTTPS GET files, so query strings cannot run remote searches.

## Calculate an estimate

The 13 calculators require Node.js 18 or newer on your computer. All use the same formulas as the website. They run locally, including when the directory is offline. No account, API key or npm package is needed. The four directory tools can still run with Python alone.

| Tool | What it returns | Period |
| --- | --- | --- |
| `ccb_estimate` | Monthly equivalent, annual child benefit and disability supplement | July 2026 to June 2027, using 2025 adjusted family net income |
| `rrsp_tax_saved` | Income tax saved on an eligible RRSP or FHSA deduction | 2026 |
| `cesg_estimate` | Federal education grant paid into one child’s RESP | 2026 |

The additional tools are `groceries_benefit_estimate`, `provincial_child_benefits`, `resp_additional_support`, `canada_workers_benefit`, `tax_adjustment_deadline`, `rdsp_grants_bonds`, `income_tax_estimate`, `tfsa_room`, `oas_recovery` and `savings_accounts_compare`. The workers benefit tool uses the 2025 return. The adjustment tool checks the ordinary federal refund window. Several benefits depend on custody, age or prior approval. When the site cannot estimate a case, it returns a reason and a null amount. Never assume that means no entitlement.

See [inputs and examples](../calculators/index.json) and [rates and official sources](../calculators/rates.json). Estimates assume the conditions described in each result. Set `language` to `fr` for French. If someone asks for a link, return the public calculator address from `page` or set `includeShareLink` to `true`. Both fields contain the same address. Never append inputs or results.

**Without MCP**, download [calculators.cjs](../calculators/calculators.cjs). The SHA-256 digest appears in the input directory above. Save a JSON input object to a local file (for this fictional example, `{"deposit":2500,"elig":"young","band":"low"}`). Run:

```sh
node calculators.cjs cesg_estimate < example.json
```

This example returns a $600 federal grant. Run `node calculators.cjs --schema` for all inputs or `node calculators.cjs --rates` for the edition’s rates. The HTTP API serves the download and documentation. Personal amounts never need to appear in an HTTP request.

## Search and read in French

Pass `"language":"fr"` to `search`, `shortlist`, `get_entry` or `list_deadlines`. The [French search directory](../fr/search/index.json) uses the same IDs, provinces and situations as the English catalogue. Results include French titles, actions and links. The complete French reading export is available at [/fr/fiches.json](/fr/fiches.json). For one record, use `/api/v1/fr/entries/{id}.json`. A record also links the versioned technical evidence file in English. You can run any local tool without MCP by passing `--call` and its name to the downloaded Python script, then supplying a JSON input object on standard input.

```sh
echo '{"language":"fr","scope":"QC","query":"CELIAPP"}' | python3 server.py --call search
```
