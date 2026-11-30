# Forbes review provenance

This independently installable skill compiles the supplied architecture, rule and review sources listed in [source-catalog](source-catalog.md), with exact source locators preserved in each rule card. Source IDs retain their original spelling; they are provenance, not project selection or a claim that every technology-specific example applies to Forbes.

Concrete implementation evidence comes from the Forbes ZIP identified in [profile-forbes](profile-forbes.md). [Project scope](project-scope.md) fixes Forbes as the sole target; [bounded patterns](codebase-patterns.md) and [infrastructure passes](infrastructure-boundaries.md) cover its MySQL Table/Database, Firestore, providers, mapping and Delegator boundaries. Source inspection is distinct from runtime verification and full semantic coverage.

The local `forbes-review-v1` rubric has 38 criteria in 11 groups and a fixed total of 100. Its dedicated Delegator group replaces an unrelated mandatory pure-Coordination layer; conditional application-coordination rules remain traceable under UCA-01. Historical source penalties are not active scoring instructions. No external skill or governance workflow is required.
