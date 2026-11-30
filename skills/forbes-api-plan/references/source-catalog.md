# Forbes source catalog

## How to use these locators

Use original supplied filenames and the exact section, line, workbook cell or slide named in each rule card. Local extraction prefixes are audit identifiers, not part of the original document title. The table records both where available. Markdown line numbers refer to unchanged supplied text; ZIP DOCX references use original entry + named section because DOCX has no stable source lines. Source titles alone do not establish priority. Never claim a compiler's example or a repeated repository pattern is customer approval.

The rule packs contain the actionable clauses needed to apply the skill. Original attachments are optional follow-up evidence, not required missing files. There are no runtime dependencies on a scratch directory or an unavailable legacy registry. Review criterion IDs are optional cross-references for the code-review rubric; planning does not calculate a score.

Original ECB-named rule compilations and historical skill documents below are retained as supplied rule provenance only. They are not Forbes implementation examples or an instruction to apply every technology-specific clause. Forbes concrete evidence is confined to the Forbes profile/patterns; no other project profile is bundled.

## Catalog

| ID | Supplied source / local audit copy | Status and limits |
|---|---|---|
| SRC-01 | `05 Domain Object.pptx` / `01-05-Domain-Object.pptx` | Training material. Explicit Domain/Factory/VO contracts; screenshot and example code may contain typos. |
| SRC-02 | `01_overview_cleanArchitecture-english.pptx` / `02-...` | Training definition of layer responsibilities, not a categorical ban on every additional class. |
| SRC-03 | `01_overview_cleanArchitecture.pptx` / `03-...` | Japanese counterpart of SRC-02; not independent confirmation. |
| SRC-04 | `11 Layout Component.pptx`, `12 Atomic Design.pptx` / `04-...`, `05-...` | Frontend components/layout. Excluded from backend scoring. |
| SRC-05 | `02_backend_clean_archtecture-english.pptx` / `06-...` | Training implementation of signup, repository interfaces and two phases. Examples return booleans/domain instances in places where later strict tables differ. |
| SRC-06 | `controller-integration-test-pattern.mdc` / `07-...` | Test recipe, not proof that real authentication, validation, or database rollback are covered. |
| SRC-07 | `use-case-layer.mdc` / `08-...` | Explicit local rule file; duplicated YAML and apparent misspelling do not change its text. |
| SRC-08 | `domain-objects-layer.mdc` / `09-...` | Explicit local rule file: Design by Contract, four entity-related files, validation schemas, immutability. |
| SRC-09 | `controller-layer.mdc` / `10-...` | Explicit HTTP, auth, validation and composition guidance. |
| SRC-10 | `rest-http.mdc` / `11-...` | Explicit REST request-file naming/template/case guidance. |
| SRC-11 | `service-layer.mdc` / `12-...` | Explicit local rule file, but defensive validation/transaction statements conflict with other layer contracts. |
| SRC-12 | `api-implementation.mdc` / `13-...` | Implementation completeness and closest-pattern research; CRUD expansion is explicitly limited by requested endpoint scope. |
| SRC-13 | `repository-layer.mdc` / `14-...` | Explicit naming, mapping, interface and no-business-logic guidance. |
| SRC-14 | `policy-guidelines.mdc` / `15-...` | Explicit Policy class/method guidance; conflicts with archive Group B's ban on separate Policy classes. |
| SRC-15 | `domain-implementation-template.mdc` / `16-...` | File templates/ERD/reference module; exact paths and package commands still need current-repository verification. |
| SRC-16 | `coding-guidelines.mdc` / `17-...` | Explicit coding requirements with a documented-exception clause at lines 146–147. |
| SRC-17 | `import-guidelines.mdc` / `18-...` | Explicit relative-import rule and ordering; its own example uses aliases. |
| SRC-18 | `unit-test-guideline.mdc` / `19-...` | Test placement/ownership and nine suggested coverage dimensions. |
| SRC-19 | `ECB_PROJECT_RULEBOOK.md` / `20-...` | Generated synthesis dated 2026-08-22, 117 normalized rules, illustrative examples. Its source hierarchy is the compiler's claim, not automatic authority over every other attachment. |
| SRC-20 | `rule_bổ_sung_từ_nhận_xét_về_repository_layer.md` / `21-...` | Repository-review synthesis. Some broad rules derive from a reviewer `???`, and several examples directly call repositories from UseCases. |
| SRC-21 | `Improvement_document_v1.xlsx` / `22-...` | Mixture of explicit rule proposals, inferred rules, historical counts and process proposals; preserve cell-level status. |
| SRC-22 | `Workflow.png`, `Workflow.txt` / `23-...`, `24-...` | Process proposal. Does not authorize installing hooks, generating spec registries, or mandatory sign-off gates. |
| SRC-23 | `ECB_Gano_Reusable_PR_Review_Rules_Last_1_Year_v2.md` / `25-...` | Curated review-derived compilation: 38 retained rules from 68 candidates; 15 demoted/conditional topics in appendix. Linked original reviews are not independently verified in this audit. |
| SRC-24 | `RULES_AND_CONVENTIONS_INDEX.md` / `26-...` | Locator index, not proof of current files, package versions, rules, or actual tests. |
| SRC-25 | `ecb-review-code-20260917T190532Z-1-001.zip` / `27-...` | Historical skill instructions and examples. Exact conventions valuable; historical weights and penalties are inconsistent and are not reused. |
| SRC-27 | `Review - Rule.md` / `29-...` | Supplied rule extract. Several paragraphs are explicitly Forbes-specific or restricted to new/modified code; no inferred universal priority by date/title. |
| SRC-28 | `Coding_Rules_Backend.md` / `30-...` | Supplied named review cases for PR 941 and general domain-language guidance. Linked PR itself not independently verified here. |

## Exact provenance and scope limits

- The supplied rulebook normalizes 117 rules and invents illustrative examples; its own proposed source hierarchy is not a global authority resolution. Rule IDs are retained as aliases in the index.
- The curated Gano source retains 38 rules. The appendix demotes or conditions 15 candidate topics; do not promote feature-specific BTC thresholds, closeableUnits details, status sets, schema cardinalities, min/max values or a particular timestamp field to universal rules. Its linked review comments are supplied citations, not independently checked live approval.
- The original review ZIP contains 19 DOCX documents. Split C4/C5 strengthen exact comments/alignment relative to `99-original-skill-verbatim`; Group B is only in that verbatim entry. Historical scoring numbers conflict and are not an active scoring source.
- `Improvement_document_v1.xlsx` mixes requirements, proposals and inferences. `Rules!E16`, `Rules!E20`, `Rules!E47` and `Coding_Convention & Coding_Stan!E2:E4` explicitly signal inference/team decision. `Review_Check_List!E25` labels infrastructure SQL placement as nonblocking debt. Cell counts/repository examples are historical observations, not proof of the target revision.
- All 95 slides in the four backend/domain decks were text-audited. All 20 unique embedded images (31 occurrences) were additionally visually audited, including identity+Props validation on Domain slides 16/19. Training screenshots contain an insufficient unanchored last-digit regex, hard-coded year/date defaults, permissive types and illustrative return contracts; do not paste them as verified production templates.
- The English/Japanese architecture decks duplicate content and media. They do not count as independent corroborating authorities. Native diagrams establish layering/direction; a combined UseCase/Service box does not authorize bypassing Services.
- The two frontend decks and Review-Rule's frontend sections are excluded from backend scoring. Workflow.png/Workflow.txt are process proposals, not authority to install hooks/CI/spec registries or impose new mandatory sign-off.
- The source index is a locator guide. A filename, package version, command or claimed test coverage in it must be verified against the target repository. Current code patterns need a commit/path/method and a stated limited reuse purpose.

## Source-derived examples versus live evidence

All inline before/after examples in these rule packs are schematic unless a card explicitly states a verified live revision/path. Names from `Coding_Rules_Backend.md` are quoted source examples; the linked PR itself and its current exports are not implied verified. A live file can demonstrate composition or ordering while still containing a transaction, import or provider defect. Record both observations.

## Important locator groups

| Topic | Exact primary locator |
|---|---|
| Exact UseCase comment shape/alignment | Original review ZIP, `references/11-usecase-coordinator-rules.md.docx`, C4–C6 |
| IRepository Methods/Service/Repository blocks | Same ZIP, `references/10-domain-valueobject-rules.md.docx`, A10 |
| Props/identity/RawDataType mapping | `Review - Rule.md`, lines 263–321 |
| Pure-build dependent-query exception | `Coding_Rules_Backend.md`, lines 81–117 |
| QueryService hidden FIFO case | `Coding_Rules_Backend.md`, lines 24–52 |
| Controller composition/two phases | `02_backend_clean_archtecture-english.pptx`, slides 21,24–25,29–31 |
| Same transaction-client binding | Original ZIP S8; rulebook ECB-R023, lines 660–690 |
| Rounding conflict | Original ZIP G1; curated Gano R38, lines 624–635; workbook Review_Check_List!C26:E26 |
| Permission/FunctionType/2FA | Workbook Review_Check_List!C12:E14 |
| New/modified provider mapper scope | `Review - Rule.md`, lines 297–321 |

## Source snapshots added 2026-11-29

| Source | Identity and bounded coverage |
|---|---|
| `forbes_private_bank_functions.zip` | SHA-256 `72ea023b24b78c9b51a12bcf043e5b7b6c623cbbc0c1b436aa3aed4663e5e7fd`; [Forbes profile](profile-forbes.md). Its embedded Git history was excluded from source inventory. |
| Pinned Forbes domain package | `@fpb/domain-types`, lock `825247247fede53ed44fe9bee7c145d10b3e1ac0`; selected affected schemas were inspected, not the whole external package. Follow actual task reexports and dependency pin. |

The 2,321 Forbes TypeScript-file structural inventory and selected semantic reads establish architecture-discovery evidence only. No application tests/typecheck/build/provider operations were run for this audit. Profiles contain portable source locators, not a dependency on the original scratch workspace. Read actual task code afresh; these snapshots do not waive any applicable requirement.
