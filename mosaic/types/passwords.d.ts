/**
 * @file
 * For the type checker alone (npm run types): Passwords, whose methods are in
 * its own module and in its parts, each a file (modules/passwords), put
 * together as it's loaded.
 */

type PasswordsOwn = (typeof import("chrome://mosaic/content/modules/Passwords.sys.mjs"))["own"];
type PasswordsPart<File extends keyof PasswordsParts> = PasswordsParts[File]["part"];
interface PasswordsParts {
  "always-ask": typeof import("chrome://mosaic/content/modules/passwords/always-ask.sys.mjs");
  backup: typeof import("chrome://mosaic/content/modules/passwords/backup.sys.mjs");
  codes: typeof import("chrome://mosaic/content/modules/passwords/codes.sys.mjs");
  fields: typeof import("chrome://mosaic/content/modules/passwords/fields.sys.mjs");
  "moving-in": typeof import("chrome://mosaic/content/modules/passwords/moving-in.sys.mjs");
  "sign-ins": typeof import("chrome://mosaic/content/modules/passwords/sign-ins.sys.mjs");
}

// (An interface, not the types joined by &: a part's methods ask it what's on
// `this`, and it asks the part for its methods. An interface can wait.)
interface MosaicPasswords
  extends
    PasswordsOwn,
    PasswordsPart<"always-ask">,
    PasswordsPart<"backup">,
    PasswordsPart<"codes">,
    PasswordsPart<"fields">,
    PasswordsPart<"moving-in">,
    PasswordsPart<"sign-ins"> {}
