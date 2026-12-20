/**
 * @file
 * For the type checker alone (npm run types): Passwords, whose methods are in
 * its own module and in its parts, each a file (modules/passwords), put
 * together as it's loaded; and what the Passwords page is sent of the vault
 * and of what's kept in it.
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

/** What the Passwords page shows of the vault and its settings (Passwords.sys.mjs: state). */
interface VaultState {
  /** Whether there is one, and it's locked ("unreadable": its file can't be read). */
  status: "none" | "locked" | "unlocked" | "unreadable";
  /** What else unlocks it. */
  ways: { recovery: boolean; windows: boolean };
  /** Whether this computer has Windows Hello. */
  hello: boolean;
  windowsRotated: boolean;
  recoveryDropped: boolean;
  /** What the guard found wrong (saving and filling are off till it's put right); null: nothing. */
  broken: string | null;
  /** How many of Firefox's sign-ins couldn't be moved in. */
  notMoved: number;
  /** The vault's file couldn't be written. */
  notWritten: boolean;
  alwaysAsk: boolean;
  /** Minutes the computer's idle before it locks; 0: never for that. */
  autoLock: number;
  /** Minutes the browser's unused before it locks; 0: never for that. */
  browserLock: number;
  saving: boolean;
  filling: boolean;
  /** The sites sign-ins are never offered for keeping on. */
  neverFor: { origin: string; site: string }[];
  /** Addresses and cards: offered for keeping, filled in (Autofill.sys.mjs: settings). */
  autofill: { addressCapture: boolean; addresses: boolean; cards: boolean };
}

/** A sign-in kept, as the Passwords page lists it: not its password (passwords/sign-ins.sys.mjs: list). */
interface ListedLogin {
  guid: string;
  origin: string;
  site: string;
  username: string;
  /** When it was made, last used and last changed (ms); 0: never. */
  created: number;
  used: number;
  changed: number;
  weak: boolean;
  /** How many other sign-ins have the same password. */
  reused: number;
  /** Whether it has a two-factor code. */
  code: boolean;
}

/** An address kept, as the Passwords page lists it (Autofill.sys.mjs: list). */
interface ListedAddress {
  guid: string;
  name: string;
  organization: string;
  street: string;
  city: string;
  region: string;
  postal: string;
  country: string;
  tel: string;
  email: string;
  used: number;
}

/** A payment card kept, as the Passwords page lists it: of its number, the last four digits only. */
interface ListedCard {
  guid: string;
  name: string;
  last4: string;
  /** "visa", "mastercard"...; "": not known. */
  network: string;
  /** "": none kept. */
  month: number | string;
  year: number | string;
  used: number;
}

/** The addresses and cards kept; both empty while the vault's locked (Autofill.sys.mjs: list). */
interface ListedAutofill {
  addresses: ListedAddress[];
  cards: ListedCard[];
}
