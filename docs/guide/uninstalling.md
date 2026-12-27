---
description: How to uninstall Mosaic Browser, what "Also delete my data" removes, and what's always left alone.
---

# Uninstalling

This page is for Windows. On Linux, see [Removing it](/guide/linux#removing-it).

Uninstall Mosaic Browser from Windows' **Installed apps** (Settings > Apps > Installed apps), as any program.

Mosaic Browser's own uninstaller opens. It removes the program and its shortcuts, the Start menu shortcuts of your [profiles](/tabs/profiles) included.

## Keeping or deleting your data

The uninstaller has one switch: **Also delete my data**.

| | What happens to your data |
|---|---|
| **Off** (as it starts) | Everything is kept, for when you install again. |
| **On** | Everything Mosaic Browser keeps for your Windows account is deleted, in every profile. |

With the switch on, this is deleted:

- History, bookmarks and cookies
- Saved passwords, addresses and cards (the vault)
- Sandboxes, and saved sandboxes
- Settings
- Your profiles' pictures
- The profiles' Windows Hello keys

::: danger This can't be undone
Deleted data doesn't go to the Recycle Bin. If you might want your passwords again, [make a backup](/passwords/managing#backups) or export them first.
:::

## What's never deleted

- **Your downloaded files.** They stay where you saved them.
- **Other Windows accounts' data.** Only the account that's uninstalling is touched.
- **Another Firefox on the same computer.** Mosaic Browser's profile is listed alongside Firefox's own, and the uninstaller removes only its own entries. A profile another install uses too, or one outside Firefox's Profiles folder, is left alone.

## Uninstalling from a standard account

A copy installed in Program Files is the whole computer's, so Windows runs its uninstaller with an administrator's rights, and asks for permission first.

If you're signed in to a standard account and give an administrator's password, Windows runs the uninstaller as that administrator, not as you. Your data can't be reached from there. The uninstaller says so, and deletes no data: the program is removed, and what you kept stays. To delete it as well, remove Mosaic Browser's profile folder yourself (see [Your data on this computer](/reference/your-data)).

## How it deletes safely

Run with an administrator's rights, an uninstaller has to be careful that nothing can steer it into deleting something else. Mosaic Browser's:

- Runs nothing from, and unpacks nothing into, a folder that an ordinary program could write to.
- Reaches what it deletes by holding each folder open and deleting what's in it through that, never by going down the same path twice. A link put in a folder's place leads nowhere.
- With an administrator's rights, refuses to go through a link on the way to your data at all. What's past the link is listed as left behind, for you to delete yourself.

## Installing again

Installed again, Mosaic Browser finds the data you kept and opens as you left it.
