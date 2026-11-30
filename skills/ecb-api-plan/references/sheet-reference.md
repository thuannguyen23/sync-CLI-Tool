# Verified REST API sheet reference

Read-only observation on 2026-11-28.

- Spreadsheet: **Backend - REST API - Forbes**.
- Source: https://docs.google.com/spreadsheets/d/1ssKeOc1tflglpJ9jFZqNtmQGEZ5tbtta653w7Di73qU/edit?gid=798631173#gid=798631173
- gid 798631173 resolves to tab **UseCase**.
- Header: UseCase!A1:S1. The user's displayed table is the G:S portion.
- Registration example: UseCase!G4:S10.
- Related Endpoint header inspected: Endpoint!A1:V6.

## Exact source columns

| Column | Original header | Plan meaning |
|---|---|---|
| G | HTTP Method | HTTP |
| H | Endpoint | Endpoint |
| I | Status | Status |
| J | No | UseCase ordinal |
| K | UseCase ID | Official ID |
| L | UseCase | Class |
| M | params | Parameters |
| N | UseCase (Methods) | Action / execute action |
| O | Sevice | Service owner (source spelling retained here) |
| P | Sevice(Methods) | Service method |
| Q | IRepository | Port and method |
| R | Repository | Concrete adapter |
| S | Remarks | Explanation |

A:F contain broader Index/Function/REST-domain/Endpoint identifiers. They can be retained if the task needs them; they are not a reason to invent official IDs.

## Example facts and limits

Rows4–10 show POST /users, IMPLEMENTED, No01, ID BE0401-0601-2101, UserCreateUseCase, register/executeRegister. The prepare rows call signup-request query, username uniqueness, inviter lookup, user creation and signup confirmation. The execute rows persist through create/update methods.

This is a **layout and traceability model**, not an ECB business spec or proof these symbols exist in ECB. The source includes `ISignUpRequest udpate`; do not propagate that spelling into a new method. Preserve it only when explicitly quoting the source, then use the method actually verified in the target repository.

The ECB ref inspected in codebase-patterns.md instead has CustomerRegisterUseCase and POST /v1/customers/register. Do not rewrite ECB to match the Forbes sample. The example's IMPLEMENTED status must not be copied onto a new plan.

Read the current target sheet and actual code again when a task relies on their latest contents. This bundled observation is not a freshness guarantee.
