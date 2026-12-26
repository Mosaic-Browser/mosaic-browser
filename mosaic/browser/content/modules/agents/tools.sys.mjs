// @ts-check
/**
 * @file
 * Every tool AI agents have in the browser, as they're told of them
 * (Agents.sys.mjs): those for a page (page-tools), for tabs (tab-tools) and
 * for the browser itself (browser-tools). An agent's told only of those its
 * access lets it use, and finds no others.
 */
import { allows } from "chrome://mosaic/content/modules/core/agent-access.sys.mjs";
import { readArguments } from "chrome://mosaic/content/modules/core/tool-arguments.sys.mjs";
import { BROWSER_TOOLS } from "chrome://mosaic/content/modules/agents/browser-tools.sys.mjs";
import { PAGE_TOOLS } from "chrome://mosaic/content/modules/agents/page-tools.sys.mjs";
import { TAB_TOOLS } from "chrome://mosaic/content/modules/agents/tab-tools.sys.mjs";

/**
 * @typedef {import("chrome://mosaic/content/modules/core/tool-arguments.sys.mjs").ArgumentSchema} ArgumentSchema
 * @typedef {import("chrome://mosaic/content/modules/core/agent-access.sys.mjs").Access} Access
 * @typedef {import("chrome://mosaic/content/modules/core/mcp.sys.mjs").ListedTool} ListedTool
 * @typedef {import("chrome://mosaic/content/modules/core/mcp.sys.mjs").ToolResult} ToolResult
 * @typedef {import("chrome://mosaic/content/modules/agents/visit.sys.mjs").Visit} Visit
 */

/**
 * A tool.
 *
 * @typedef {object} Tool
 * @property {string} name
 * @property {string} title in a few words, for a person
 * @property {string} description for the agent's model: all it knows of it
 * @property {Access} needs the least access that has it
 * @property {"read"|"act"|"open"|"tabs"|"script"|"browser"} did what the user's told was
 *   done with it (window/agents.mjs)
 * @property {Record<string, ArgumentSchema>} takes
 * @property {string[]} [required] of what it takes
 * @property {boolean} [changes] it may change or lose something
 * @property {boolean} [again] done twice, it's as done once
 * @property {(visit: Visit, args: Record<string, *>) => Promise<string|ToolResult>} run
 */

/** @type {Tool[]} */
const TOOLS = [...TAB_TOOLS, ...PAGE_TOOLS, ...BROWSER_TOOLS];

/**
 * What a tool takes, as a schema.
 *
 * @param {Tool} tool
 * @returns {ArgumentSchema}
 */
const schemaOf = (tool) => ({
  type: "object",
  properties: tool.takes,
  ...(tool.required ? { required: tool.required } : {}),
  additionalProperties: false,
});

/**
 * The tools an agent may use, as the protocol lists them.
 *
 * @param {Access} access
 * @returns {ListedTool[]}
 */
export function listTools(access) {
  return TOOLS.filter((tool) => allows(access, tool.needs)).map((tool) => ({
    name: tool.name,
    title: tool.title,
    description: tool.description,
    inputSchema: schemaOf(tool),
    annotations: {
      readOnlyHint: tool.needs === "look" || (tool.did === "browser" && !tool.changes),
      destructiveHint: Boolean(tool.changes),
      idempotentHint: Boolean(tool.again),
      openWorldHint: tool.did !== "browser" && tool.did !== "tabs",
    },
  }));
}

/**
 * A tool by its name, if an agent may use it; and what it was given, read.
 *
 * @param {string} name
 * @param {Access} access
 * @param {*} given
 * @returns {{ tool: Tool, args?: Record<string, *>, problem?: string }|null}
 *   `problem`: why it can't be used so, or by it at all. null: there's none
 */
export function findTool(name, access, given) {
  const tool = TOOLS.find((each) => each.name === name);
  if (!tool) return null;
  if (!allows(access, tool.needs))
    return { tool, problem: "The user doesn't let you do that. (They can, in Mosaic Browser's settings: AI agents.)" };
  return { tool, ...readArguments(schemaOf(tool), given) };
}
