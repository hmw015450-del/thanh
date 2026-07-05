import { type Plugin, tool } from "@opencode-ai/plugin"

const API_BASE = "https://apihub.agnes-ai.com"
const API_KEY_ENV = "AGNES_API_KEY"

function getApiKey(ctx: any): string {
  const envKey = process.env[API_KEY_ENV]
  if (envKey) return envKey
  throw new Error(
    `AGNES_API_KEY environment variable not set. Set it with: $env:AGNES_API_KEY = "sk-..."`
  )
}

export const AgnesMediaPlugin: Plugin = async (ctx) => {
  return {
    tool: {
      agnes_generate_image: tool({
        description:
          "Generate an image using Agnes AI Image 2.1 Flash model. Returns a URL to the generated image.",
        args: {
          prompt: tool.schema
            .string()
            .describe("Text description of the image to generate"),
          size: tool.schema
            .string()
            .optional()
            .default("1024x768")
            .describe("Image size, e.g. 1024x768, 1920x1080"),
        },
        async execute(args) {
          const body = {
            model: "agnes-image-2.1-flash",
            prompt: args.prompt,
            n: 1,
            size: args.size || "1024x768",
          }
          const res = await fetch(`${API_BASE}/v1/images/generations`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${getApiKey(ctx)}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          })
          if (!res.ok) {
            const text = await res.text()
            throw new Error(`Image API error (${res.status}): ${text}`)
          }
          const data = (await res.json()) as any
          return data.data[0].url
        },
      }),

      agnes_generate_video: tool({
        description:
          "Generate a video using Agnes AI Video v2.0 model. Returns a task ID to check progress.",
        args: {
          prompt: tool.schema
            .string()
            .describe("Text description of the video to generate"),
          width: tool.schema
            .number()
            .optional()
            .default(1152)
            .describe("Video width in pixels"),
          height: tool.schema
            .number()
            .optional()
            .default(768)
            .describe("Video height in pixels"),
          num_frames: tool.schema
            .number()
            .optional()
            .default(49)
            .describe("Number of frames (49 or 121)"),
        },
        async execute(args) {
          const body = {
            model: "agnes-video-v2.0",
            prompt: args.prompt,
            width: args.width || 1152,
            height: args.height || 768,
            num_frames: args.num_frames || 49,
            frame_rate: 24,
          }
          const res = await fetch(`${API_BASE}/v1/videos`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${getApiKey(ctx)}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          })
          if (!res.ok) {
            const text = await res.text()
            throw new Error(`Video API error (${res.status}): ${text}`)
          }
          const data = (await res.json()) as any
          return JSON.stringify(
            {
              task_id: data.task_id,
              video_id: data.video_id,
              status: data.status,
              message: "Video generation started. Use agnes_check_video to check progress.",
            },
            null,
            2
          )
        },
      }),

      agnes_check_video: tool({
        description:
          "Check the status of a video generation task. Returns the current status and video URL if ready.",
        args: {
          video_id: tool.schema
            .string()
            .describe("The video_id returned from agnes_generate_video"),
        },
        async execute(args) {
          const res = await fetch(
            `${API_BASE}/agnesapi?video_id=${encodeURIComponent(args.video_id)}`,
            {
              headers: {
                Authorization: `Bearer ${getApiKey(ctx)}`,
              },
            }
          )
          if (!res.ok) {
            const text = await res.text()
            throw new Error(`Video status API error (${res.status}): ${text}`)
          }
          const data = await res.text()
          return data
        },
      }),
    },
  }
}
