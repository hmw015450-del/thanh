# AGENTS.md

## Project Structure

This is an **OpenCode plugin project** with a single custom plugin for Agnes AI media generation.

- `opencode.json` — OpenCode config with provider/model settings
- `.opencode/plugins/agnes-media.ts` — Custom plugin exposing image/video generation tools
- `sample_customers.csv` — Test data (not used by plugin)

## Plugin Development

### Setup
```bash
cd .opencode
npm install
```

### Key Environment Variable
```
AGNES_API_KEY=sk-...
```
Required by `agnes-media.ts`. Throws on missing key.

### Plugin API
The plugin exposes 3 tools via `@opencode-ai/plugin`:
- `agnes_generate_image` — Text-to-image (1024x768 default)
- `agnes_generate_video` — Text-to-video (returns task_id, poll with `agnes_check_video`)
- `agnes_check_video` — Check video generation status

### API Endpoints
- Image: `POST https://apihub.agnes-ai.com/v1/images/generations`
- Video: `POST https://apihub.agnes-ai.com/v1/videos`
- Status: `GET https://apihub.agnes-ai.com/agnesapi?video_id=...`

### Conventions
- Plugin uses `tool.schema` for arg validation (Zod-style)
- Error handling: throw on API errors, return raw response text for video status
- Video returns JSON stringified object (not parsed) for status checks
