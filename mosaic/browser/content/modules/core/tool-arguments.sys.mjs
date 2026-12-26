// @ts-check
/**
 * @file
 * What an AI agent gave one of our tools (agents/), read by the tool's own
 * schema: the part of JSON Schema our tools say theirs in, no more. Each
 * problem is said in words the agent can put right: they're read by a
 * model, which then asks again.
 */

/**
 * What a tool takes, or a part of it.
 *
 * @typedef {object} ArgumentSchema
 * @property {"object"|"string"|"integer"|"number"|"boolean"|"array"} type
 * @property {string} [description]
 * @property {Record<string, ArgumentSchema>} [properties] an object's
 * @property {string[]} [required]
 * @property {boolean} [additionalProperties] always false in ours
 * @property {ArgumentSchema} [items] an array's
 * @property {number} [maxItems]
 * @property {Array<string|number>} [enum]
 * @property {number} [minimum]
 * @property {number} [maximum]
 * @property {number} [minLength]
 * @property {number} [maxLength]
 * @property {*} [default] what it is, not given
 */

/** What's wrong with an argument, said to the agent. */
class ArgumentError extends Error {}

/**
 * `value` as `schema` has it. (A number or a yes-or-no given as text, as
 * some agents give them, is taken for what it says.)
 *
 * @param {ArgumentSchema} schema
 * @param {*} value
 * @param {string} name what it's called, for the problem
 * @returns {*}
 */
function read(schema, value, name) {
  switch (schema.type) {
    case "object": {
      if (!value || typeof value !== "object" || Array.isArray(value)) throw new ArgumentError(`${name} is an object.`);
      const properties = schema.properties ?? {};
      for (const key of Object.keys(value)) {
        if (Object.hasOwn(properties, key)) continue;
        const known = Object.keys(properties);
        throw new ArgumentError(
          `There's no ${key} here. ${known.length ? `It takes: ${known.join(", ")}.` : "It takes nothing."}`,
        );
      }
      /** @type {Record<string, *>} */
      const out = {};
      for (const [key, each] of Object.entries(properties)) {
        const given = Object.hasOwn(value, key) ? value[key] : undefined;
        if (given === undefined || given === null) {
          if (schema.required?.includes(key)) throw new ArgumentError(`${key} is needed.`);
          if (each.default !== undefined) out[key] = each.default;
          continue;
        }
        out[key] = read(each, given, key);
      }
      return out;
    }
    case "array": {
      if (!Array.isArray(value)) throw new ArgumentError(`${name} is a list.`);
      if (schema.maxItems !== undefined && value.length > schema.maxItems)
        throw new ArgumentError(`${name} has at most ${schema.maxItems} items.`);
      return value.map((item) => (schema.items ? read(schema.items, item, `Each of ${name}`) : item));
    }
    case "boolean":
      if (value === "true" || value === true) return true;
      if (value === "false" || value === false) return false;
      throw new ArgumentError(`${name} is true or false.`);
    case "integer":
    case "number": {
      const number = typeof value === "string" && value.trim() ? Number(value) : value;
      if (typeof number !== "number" || !Number.isFinite(number)) throw new ArgumentError(`${name} is a number.`);
      if (schema.type === "integer" && !Number.isInteger(number)) throw new ArgumentError(`${name} is a whole number.`);
      if (schema.minimum !== undefined && number < schema.minimum)
        throw new ArgumentError(`${name} is at least ${schema.minimum}.`);
      if (schema.maximum !== undefined && number > schema.maximum)
        throw new ArgumentError(`${name} is at most ${schema.maximum}.`);
      return number;
    }
    default:
      if (typeof value !== "string") throw new ArgumentError(`${name} is text.`);
      if (schema.enum && !schema.enum.includes(value))
        throw new ArgumentError(`${name} is one of: ${schema.enum.join(", ")}.`);
      if (schema.minLength !== undefined && value.length < schema.minLength)
        throw new ArgumentError(`${name} can't be empty.`);
      if (schema.maxLength !== undefined && value.length > schema.maxLength)
        throw new ArgumentError(`${name} is at most ${schema.maxLength} characters.`);
      return value;
  }
}

/**
 * What a tool was given, read by its schema: each with its default where it
 * wasn't given, and nothing the schema doesn't have.
 *
 * @param {ArgumentSchema} schema the tool's (an object's)
 * @param {*} given
 * @returns {{ args?: Record<string, *>, problem?: string }} what it's to be
 *   done with, or what's wrong
 */
export function readArguments(schema, given) {
  try {
    return { args: read(schema, given ?? {}, "What a tool's given") };
  } catch (error) {
    if (error instanceof ArgumentError) return { problem: error.message };
    throw error;
  }
}
