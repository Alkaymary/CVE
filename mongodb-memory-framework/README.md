# OpenCode MongoDB Memory

An OpenCode 2 plugin that stores explicit project and personal memories in MongoDB and recalls relevant entries during model requests.

## Features

- `mongodb_memory_add`, `mongodb_memory_search`, `mongodb_memory_list`, `mongodb_memory_forget`, and `mongodb_memory_status` tools.
- Project-scoped and user-scoped records, with SHA-256 scope IDs rather than raw paths/usernames in documents.
- MongoDB text-index search and bounded automatic context recall.
- Duplicate memory prevention, private-block removal, bounded queries/results, and scoped deletion.
- Cross-project personal memories and project-isolated memories, with bounded automatic recall.
- Automatic learning guidance: after a verified task, the agent may save a concise durable lesson through `mongodb_memory_learn`; the plugin never copies full conversations.
- Credential-pattern checks reject likely secrets before any memory is persisted. `<private>...</private>` blocks are removed first.

## Configuration

Defaults to `mongodb://127.0.0.1:37017`, database `oc_global`, collection `memories`, and automatic recall enabled.

| Variable | Purpose |
| --- | --- |
| `OPENCODE_MEMORY_MONGODB_URI` | MongoDB connection string; credentials should come from the environment, not this repository. |
| `OPENCODE_MEMORY_DATABASE` | Database name. |
| `OPENCODE_MEMORY_COLLECTION` | Collection name. |
| `OPENCODE_MEMORY_USER_ID` | Optional stable identity for personal-memory scoping. |
| `OPENCODE_MEMORY_AUTO_RECALL` | Set to `false` to disable prompt-time search. |
| `OPENCODE_MEMORY_AUTO_LEARN` | Set to `false` to disable verified-lesson learning guidance. Enabled by default when this plugin is installed. |
| `OPENCODE_MEMORY_TEST_URI` | Optional URI for integration tests, which use a dedicated test database and delete only their scoped test records. |

For cross-project use, register this plugin in the user's global OpenCode configuration (`~/.config/opencode/opencode.jsonc`) using its absolute plugin directory. Project lessons stay scoped to the current canonical project; only explicitly cross-project preferences belong in personal scope. Learning is model-guided rather than transcript ingestion, so the agent is instructed to save only verified, transferable lessons and skip uncertain or temporary information.

MongoDB 6.0 supports the text search used by this initial version. Vector search and embeddings are not required.

## Development

```sh
npm install
npm run typecheck
npm test
```
