// @ts-check
/**
 * @file
 * The Model Context Protocol (modelcontextprotocol.io), as the browser's
 * server speaks it to AI agents (Agents.sys.mjs): a message in, its answer
 * out. What the tools do is the server's own (`McpServer`); how a message
 * gets here is agents/server.sys.mjs's.
 *
 * It speaks two ways at once, by what each message says of itself:
 *
 * - as the protocol is since 2026-07-28: every request stands alone, saying
 *   which version it's in and what its client can do (its `_meta`), with
 *   the same said again in its HTTP headers, checked against it;
 * - as it was before (2024-11-05 to 2025-11-25): a client starts with
 *   `initialize`, which settles the version, and goes on from there. Most
 *   agents still do. (Nothing's kept between its messages here either: the
 *   versions differ in nothing our tools need.)
 *
 * The answers are always one JSON message each, never a stream: the tools
 * have nothing to say before they're done, and nothing changes by itself
 * that a client's told of.
 */

/** The versions it speaks: the newest, and those that begin with `initialize`. */
export const VERSIONS = ["2026-07-28"];
export const OLDER_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

const META = "io.modelcontextprotocol/";
const LIST_FOR = 60 * 1000; // ms a client may keep a list: the user may change what an agent's allowed
const HELLO_FOR = 60 * 60 * 1000;
const BATCH_MAX = 20; // messages in one (2025-03-26 has them)

/** What can be wrong with a message, as the protocol numbers them. */
export const CODES = {
  notJson: -32700,
  notAMessage: -32600,
  noMethod: -32601,
  badParams: -32602,
  failed: -32603,
  badHeaders: -32020,
  badVersion: -32022,
};

/** A request that can't be done, as the protocol says it: its code, and `data` if there's more to say. */
export class RpcError extends Error {
  /**
   * @param {number} code one of CODES
   * @param {string} message
   * @param {{ data?: *, status?: number }} [more] `status`: the HTTP answer's
   */
  constructor(code, message, { data, status = 200 } = {}) {
    super(message);
    this.code = code;
    this.data = data;
    this.status = status;
  }
}

/**
 * A tool as a client's told of it.
 *
 * @typedef {object} ListedTool
 * @property {string} name
 * @property {string} title
 * @property {string} description
 * @property {import("./tool-arguments.sys.mjs").ArgumentSchema} inputSchema
 * @property {{ readOnlyHint: boolean, destructiveHint: boolean, idempotentHint: boolean, openWorldHint: boolean }} annotations
 */

/**
 * What a tool gives back: text and pictures, or (`isError`) why it couldn't.
 *
 * @typedef {object} ToolResult
 * @property {Array<{ type: "text", text: string }|{ type: "image", data: string, mimeType: string }>} content
 * @property {boolean} [isError]
 */

/**
 * Something a client can have by its address: a tab, for one.
 *
 * @typedef {object} ListedResource
 * @property {string} uri
 * @property {string} name
 * @property {string} [title]
 * @property {string} [description]
 * @property {string} [mimeType]
 */

/**
 * What the browser does for one agent.
 *
 * @typedef {object} McpServer
 * @property {{ name: string, title: string, version: string }} info
 * @property {string} instructions how to use it, for the agent's model
 * @property {() => ListedTool[]} tools those the agent may use
 * @property {(name: string, args: *, signal: AbortSignal|null) => Promise<ToolResult|null>} call
 *   null: there's no such tool, for this agent
 * @property {() => ListedResource[]} resources
 * @property {(uri: string, signal: AbortSignal|null) => Promise<{ uri: string, mimeType: string, text: string }|null>} read
 *   null: there's none there
 */

/**
 * What came with a message: its HTTP headers, by name in lower case; and
 * whether it came through the bridge for agents that only start programs
 * (stdio), whose messages have no headers of their own to check.
 *
 * @typedef {{ headers: Map<string, string>, bridged?: boolean, signal?: AbortSignal|null }} Came
 */

/**
 * An answer: the HTTP status, and the message (null: none).
 *
 * @typedef {{ status: number, body: *|null }} Answer
 */

const isObject = (/** @type {*} */ value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/**
 * A header's value as what it stands for (text that isn't plain ASCII is
 * sent as =?base64?...?=).
 *
 * @param {string|undefined} value
 * @returns {string|undefined}
 */
function headerText(value) {
  const coded = /^=\?base64\?([A-Za-z0-9+/]*={0,2})\?=$/.exec(value ?? "");
  if (!coded) return value;
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(coded[1]), (c) => c.charCodeAt(0)));
  } catch {
    return undefined;
  }
}

/**
 * Whether a message is one of the newest protocol's: it says its version
 * itself, it's a request only that has, or its headers say so.
 *
 * @param {*} message
 * @param {Came} came
 * @returns {boolean}
 */
function isModern(message, came) {
  if (message.method === "initialize") return false;
  return (
    message.params?._meta?.[`${META}protocolVersion`] !== undefined ||
    message.method === "server/discover" ||
    VERSIONS.includes(came.headers.get("mcp-protocol-version") ?? "")
  );
}

/**
 * Throws if a modern request doesn't say what it must, or its headers don't
 * say the same.
 *
 * @param {*} message
 * @param {Came} came
 */
function checkModern(message, came) {
  const meta = message.params?._meta;
  const version = meta?.[`${META}protocolVersion`];
  const header = came.headers.get("mcp-protocol-version");
  if (!came.bridged && (header === undefined || (version !== undefined && header !== version)))
    throw new RpcError(CODES.badHeaders, "Header mismatch: MCP-Protocol-Version isn't the version in _meta", {
      status: 400,
    });
  if (typeof version !== "string")
    throw new RpcError(CODES.badParams, `_meta needs ${META}protocolVersion`, { status: 400 });
  if (!VERSIONS.includes(version))
    throw new RpcError(CODES.badVersion, "Unsupported protocol version", {
      status: 400,
      data: { supported: [...VERSIONS, ...OLDER_VERSIONS], requested: version },
    });
  if (!isObject(meta[`${META}clientCapabilities`]))
    throw new RpcError(CODES.badParams, `_meta needs ${META}clientCapabilities`, { status: 400 });
  if (came.bridged) return;
  if (came.headers.get("mcp-method") !== message.method)
    throw new RpcError(CODES.badHeaders, "Header mismatch: Mcp-Method isn't the message's method", { status: 400 });
  const named =
    message.method === "tools/call" || message.method === "prompts/get"
      ? message.params.name
      : message.method === "resources/read"
        ? message.params.uri
        : undefined;
  if (named !== undefined && headerText(came.headers.get("mcp-name")) !== named)
    throw new RpcError(CODES.badHeaders, "Header mismatch: Mcp-Name isn't what the message names", { status: 400 });
}

/**
 * What a request asks for, done.
 *
 * @param {*} message
 * @param {McpServer} server
 * @param {{ modern: boolean, signal: AbortSignal|null }} how
 * @returns {Promise<object>} its result
 */
async function resultOf(message, server, { modern, signal }) {
  const params = message.params ?? {};
  const capabilities = { tools: {}, resources: {} };
  // (How long a client may keep a list, and that it's this agent's alone.)
  const kept = modern ? { ttlMs: LIST_FOR, cacheScope: "private" } : {};
  switch (message.method) {
    case "server/discover":
      return {
        supportedVersions: [...VERSIONS, ...OLDER_VERSIONS],
        capabilities,
        instructions: server.instructions,
        ttlMs: HELLO_FOR,
        cacheScope: "private",
      };
    case "initialize": {
      if (modern) break;
      const asked = params.protocolVersion;
      return {
        protocolVersion: OLDER_VERSIONS.includes(asked) ? asked : OLDER_VERSIONS[0],
        capabilities,
        serverInfo: server.info,
        instructions: server.instructions,
      };
    }
    case "ping":
      if (modern) break;
      return {};
    case "tools/list":
      return { tools: server.tools(), ...kept };
    case "tools/call": {
      if (typeof params.name !== "string") throw new RpcError(CODES.badParams, "A tool's name is needed");
      const result = await server.call(params.name, params.arguments, signal);
      if (!result) throw new RpcError(CODES.badParams, `Unknown tool: ${params.name.slice(0, 100)}`);
      return result;
    }
    case "resources/list":
      return { resources: server.resources(), ...kept, ...(modern ? { ttlMs: 0 } : {}) }; // (the tabs: as they are now)
    case "resources/templates/list":
      return {
        resourceTemplates: [
          {
            uriTemplate: "mosaic://tab/{id}",
            name: "tab",
            title: "An open tab",
            description: "The text of the page in a tab, by the tab's id",
            mimeType: "text/plain",
          },
        ],
        ...kept,
      };
    case "resources/read": {
      if (typeof params.uri !== "string") throw new RpcError(CODES.badParams, "A resource's uri is needed");
      const found = await server.read(params.uri, signal);
      if (!found)
        throw new RpcError(CODES.badParams, "Resource not found", { data: { uri: params.uri.slice(0, 2000) } });
      return { contents: [found], ...(modern ? { ttlMs: 0, cacheScope: "private" } : {}) };
    }
  }
  throw new RpcError(CODES.noMethod, `Method not found: ${message.method.slice(0, 100)}`, {
    status: modern ? 404 : 200,
  });
}

/**
 * The message that says what went wrong with another.
 *
 * @param {*} id the other's (null: it has none that can be read)
 * @param {*} error
 * @returns {{ status: number, body: * }}
 */
function failure(id, error) {
  if (!(error instanceof RpcError)) {
    console.error("Mosaic Browser: an agent's request", error);
    return failure(id, new RpcError(CODES.failed, "Mosaic Browser couldn't do that"));
  }
  return {
    status: error.status,
    body: {
      jsonrpc: "2.0",
      id: id ?? null,
      error: {
        code: error.code,
        message: error.message,
        ...(error.data === undefined ? {} : { data: error.data }),
      },
    },
  };
}

/**
 * One message answered.
 *
 * @param {*} message
 * @param {McpServer} server
 * @param {Came} came
 * @returns {Promise<Answer>}
 */
async function answerOne(message, server, came) {
  if (!isObject(message) || message.jsonrpc !== "2.0")
    return failure(null, new RpcError(CODES.notAMessage, "Not a JSON-RPC 2.0 message", { status: 400 }));
  // (An answer of the client's to something we never ask.)
  if (message.method === undefined && ("result" in message || "error" in message)) return { status: 202, body: null };
  const { id } = message;
  const hasId = typeof id === "string" || (typeof id === "number" && Number.isFinite(id));
  if (typeof message.method !== "string" || (id !== undefined && !hasId))
    return failure(
      hasId ? id : null,
      new RpcError(CODES.notAMessage, "Not a request, nor a notification", { status: 400 }),
    );
  if (id === undefined) return { status: 202, body: null }; // (a notification: there's none we do anything for)
  try {
    if (message.params !== undefined && !isObject(message.params))
      throw new RpcError(CODES.badParams, "params is an object", { status: 400 });
    const modern = isModern(message, came);
    if (modern) checkModern(message, came);
    else {
      const version = came.headers.get("mcp-protocol-version");
      if (version !== undefined && message.method !== "initialize" && !OLDER_VERSIONS.includes(version))
        throw new RpcError(CODES.badVersion, "Unsupported protocol version", {
          status: 400,
          data: { supported: [...VERSIONS, ...OLDER_VERSIONS], requested: version },
        });
    }
    const result = await resultOf(message, server, { modern, signal: came.signal ?? null });
    return {
      status: 200,
      body: {
        jsonrpc: "2.0",
        id,
        result: modern ? { resultType: "complete", ...result, _meta: { [`${META}serverInfo`]: server.info } } : result,
      },
    };
  } catch (error) {
    return failure(id, error);
  }
}

/**
 * What a client sent, answered.
 *
 * @param {string} text the body: a message, or several (2025-03-26's
 *   batches), as JSON
 * @param {McpServer} server what the agent it's from may have done
 * @param {Came} came
 * @returns {Promise<Answer>}
 */
export async function answer(text, server, came) {
  let message;
  try {
    message = JSON.parse(text);
  } catch {
    return failure(null, new RpcError(CODES.notJson, "Not JSON", { status: 400 }));
  }
  if (!Array.isArray(message)) return answerOne(message, server, came);
  if (!message.length || message.length > BATCH_MAX)
    return failure(null, new RpcError(CODES.notAMessage, `A batch has 1 to ${BATCH_MAX} messages`, { status: 400 }));
  const bodies = [];
  for (const each of message) {
    const { body } = await answerOne(each, server, came); // (one after another, as they were put)
    if (body) bodies.push(body);
  }
  return bodies.length ? { status: 200, body: bodies } : { status: 202, body: null };
}
