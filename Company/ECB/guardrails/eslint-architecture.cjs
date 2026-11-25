// Architecture overrides relocated without semantic changes from the supplied v1 config.
// packageRoot is functions/, not this module's .agents/integrations directory.
module.exports = (packageRoot) => {
  const docArchitectureSeverity = process.env.ECB_ARCHITECTURE_LINT_WARN_ONLY === "1"
    ? "warn"
    : "error";
  const inferredArchitectureSeverity = "warn";
  return [
    {
      files: ["src/domain/**/*.ts", "src/value/**/*.ts"],
      rules: {
        "import/no-restricted-paths": [
          docArchitectureSeverity,
          {
            basePath: packageRoot,
            zones: [
              {
                target: "./src/domain",
                from: "./src/controller",
                message: "[DOC] Domain must not depend on Controller/Gateway.",
              },
              {
                target: "./src/domain",
                from: "./src/middleware",
                message: "[DOC] Domain must not depend on HTTP middleware.",
              },
              {
                target: "./src/domain",
                from: "./src/cron",
                message: "[DOC] Domain must not depend on cron/Gateway code.",
              },
              {
                target: "./src/domain",
                from: "./src/repository",
                message: "[DOC] Domain must depend on repository contracts, not repository implementations.",
              },
              {
                target: "./src/domain",
                from: "./src/infrastructure",
                message: "[DOC] Domain must be independent of concrete infrastructure.",
              },
              {
                target: "./src/value",
                from: "./src/controller",
                message: "[DOC] ValueObject code must not depend on Controller/Gateway.",
              },
              {
                target: "./src/value",
                from: "./src/repository",
                message: "[DOC] ValueObject code must not depend on repository implementations.",
              },
              {
                target: "./src/value",
                from: "./src/infrastructure",
                message: "[DOC] ValueObject code must be independent of concrete infrastructure.",
              },
            ],
          },
        ],
        "no-restricted-imports": [
          docArchitectureSeverity,
          {
            paths: [
              {
                name: "express",
                message: "[DOC] Domain/ValueObject must receive framework-independent data, not Express types.",
              },
              {
                name: "@prisma/client",
                message: "[DOC] Domain/ValueObject must not depend on Prisma.",
              },
              {
                name: "firebase-admin",
                message: "[DOC] Domain/ValueObject must not depend on Firebase infrastructure.",
              },
              {
                name: "axios",
                message: "[DOC] Domain/ValueObject must not depend on HTTP infrastructure.",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["src/useCase/**/*.ts", "src/service/**/*.ts"],
      excludedFiles: [
        "**/*.test.ts",
        "**/*.spec.ts",
        "**/__tests__/**/*.ts",
      ],
      rules: {
        "import/no-restricted-paths": [
          docArchitectureSeverity,
          {
            basePath: packageRoot,
            zones: [
              {
                target: "./src/useCase",
                from: "./src/controller",
                message: "[DOC] UseCase must not depend on Controller/Gateway.",
              },
              {
                target: "./src/useCase",
                from: "./src/middleware",
                message: "[DOC] UseCase must not depend on HTTP middleware.",
              },
              {
                target: "./src/useCase",
                from: "./src/cron",
                message: "[DOC] UseCase must not depend on cron/Gateway code.",
              },
              {
                target: "./src/useCase",
                from: "./src/repository",
                message: "[DOC] UseCase must depend on repository interfaces, not repository implementations.",
              },
              {
                target: "./src/service",
                from: "./src/controller",
                message: "[DOC] Service must not depend on Controller/Gateway.",
              },
              {
                target: "./src/service",
                from: "./src/middleware",
                message: "[DOC] Service must not depend on HTTP middleware.",
              },
              {
                target: "./src/service",
                from: "./src/cron",
                message: "[DOC] Service must not depend on cron/Gateway code.",
              },
              {
                target: "./src/service",
                from: "./src/repository",
                message: "[DOC] Service must depend on repository interfaces, not repository implementations.",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["src/service/**/*.ts"],
      excludedFiles: [
        "**/*.test.ts",
        "**/*.spec.ts",
        "**/__tests__/**/*.ts",
      ],
      rules: {
        "no-restricted-imports": [
          docArchitectureSeverity,
          {
            paths: [
              {
                name: "@prisma/client",
                message: "[DOC] Service must remain independent of concrete Prisma infrastructure.",
              },
            ],
          },
        ],
      },
    },
    {
      files: ["src/controller/**/*.ts"],
      rules: {
        "import/no-restricted-paths": [
          docArchitectureSeverity,
          {
            basePath: packageRoot,
            zones: [
              {
                target: "./src/controller",
                from: "./src/service",
                message: "[DOC] Controller must invoke UseCase rather than bypassing it to Service.",
              },
            ],
          },
        ],
        "no-restricted-imports": [
          inferredArchitectureSeverity,
          {
            patterns: [
              {
                group: [
                  "helper/calculation/**",
                  "**/helper/calculation/**",
                  "**/currencyHelper",
                  "**/currencyHelper.*",
                ],
                message: "[INFERRED] Business/financial calculation helpers in Controller are a strong misplaced-logic signal; move the behavior to the owning UseCase/Service/Domain unless an approved exception exists.",
              },
            ],
          },
        ],
        "no-restricted-syntax": [
          inferredArchitectureSeverity,
          {
            selector: "CallExpression[callee.object.name='JSON'][callee.property.name='parse']",
            message: "[INFERRED] JSON.parse in Controller may bypass DomainObject/Factory validation. Confirm the responsibility before merge; this warning is not a blocker by itself.",
          },
        ],
      },
    },
  ];
};
