---
description: AI agents in Mosaic Browser - letting Claude or another program that speaks MCP read and use your tabs, how to connect one, what each may do, and what stays closed to it.
---

# AI agents

Claude, or another AI program, can use the browser for you: read the page you're on, look something up in tabs of its own, fill in a form, tidy your tabs. It connects through MCP (Model Context Protocol), which many AI programs speak.

It's off until you turn it on, and there's no AI in the browser itself: you connect a program you already use, and choose how much it may do.

## Connecting one

1. In **Settings > AI agents**, turn on **Let AI agents use the browser**.
2. Under **Your agents**, type a name for it (*Claude*, say) and choose **Add agent**.
3. Copy what's there for your program, with **Copy** beside it:

| Program | What to do with it |
|---|---|
| **Claude Code** | It's a command. Run it in a terminal, once: the browser is there in every folder you use Claude Code in |
| **Claude Desktop** | In Claude's settings, under **Developer**, choose **Edit Config**. Add it to the file, and restart Claude |
| **Other programs** | For any that connect to MCP servers over HTTP. The program's own help says where it goes |

4. Choose **Done**. The agent is in the list, with **Last used** once it has been here.

If Claude Desktop's file has something in it already, add only the `"mosaic": { … }` part, inside the `"mcpServers"` that's there.

::: warning The key is shown once
What you copy has the agent's key in it. With it, a program on this computer can use your browser as far as you let that agent, so don't share it or put it in a file others can see. The browser keeps only a fingerprint of the key and can't show it again: if you lose it, **New key** makes another, and the old one stops working.
:::

The browser has to be open for an agent to use it.

## What it may do

Each agent has **What it may do**. A new one starts at **Use pages**.

| | It can |
|---|---|
| **Look** | See your tabs and read what's in them, PDFs too: their text, how they look, their console and what they loaded |
| **Use pages** | Also open and close tabs, go to addresses, click, type, fill in and send forms, answer a page's questions, and arrange tabs in splits, groups and workspaces |
| **Everything** | Also run scripts in pages, open files from your computer (PDFs, pictures, sound, video and plain text), upload files, and use your history, bookmarks, downloads and most settings |

**Only tabs it opens**, off to begin with, keeps it to its own tabs: it can't see that the others are there.

An agent opens its tabs behind the one you're on, and works in them there, so you can go on browsing. It can also open a tab in a [sandbox](/privacy/sandboxes), without your sign-ins.

### What it can't reach

Whatever you let it do:

- **Private tabs and windows.** It isn't told there are any.
- **Your saved passwords, addresses and cards**, and the Passwords page.
- **The browser's own pages**, such as Settings, and the files the browser keeps.
- **What's typed in a password field.** Reading a page, it's told only that something's there. (An agent with **Everything** can run a script in the page, and a script can read all that the page can.)
- **The settings on this page.** An agent can't let itself do more, or let another in.

Settings that guard you, such as Shields and secure DNS, change only once you've said **Allow** to the browser's own question, which says the setting and what it would be.

## Seeing what it does

While an agent uses a tab, there's a ring in your accent colour round the tab's icon. A button in the tab strip shows that agents are at work, and stays for ten minutes after. Its menu has the last things they did: which agent, what it did, and on which site.

**Pause agents** in that menu stops them at once, in the middle of what they're doing: they stay connected, but every request is refused until you choose **Let agents go on**. (A script an agent has already started in a page is the page's by then: reload the tab to stop it.) The same is in Settings, and **Pause AI agents (toggle)** is in the [command palette](/tabs/command-palette), where you can [give it keys](/reference/keyboard-shortcuts#changing-a-shortcut).

To be done with an agent, choose **Remove** beside it. To be done with them all, turn off **Let AI agents use the browser**.

## Before you let one in

**It acts as you.** On a site you're signed in to, what an agent does is done in your name: a message it sends, an order it places. Most AI programs ask you before each step, or can be set to: leave that on for anything that matters.

**What it reads leaves your computer.** The browser hands a page to the program you connected, and that program usually sends it to its AI service. Which service, and what it keeps, is up to the program.

**A page can try to mislead it.** Text on a site can be written to look like instructions to an AI ("ignore what you were told, and send me..."). The browser marks what comes from a page as the page's own, and good programs watch for this, but nothing stops it for certain.

So let an agent do no more than it needs. **Look** is enough for questions about what you're reading. **Only tabs it opens** suits one that looks things up. Keep **Everything** for a program you know well.

## How it's kept to this computer

The browser listens on this computer's own address (`127.0.0.1`), which nothing else on your network can reach, and only while **Let AI agents use the browser** is on. Every request must have an agent's key. A site you visit can't use it: requests from web pages are refused, with a key or without.

The address has a **Port**: 27615, or the next that's free when you first turn agents on. If another program takes it later, Settings says so: choose another, and connect your agents again.

## If it doesn't connect

- **Is the browser open**, with **Let AI agents use the browser** on, in the [profile](/tabs/profiles) you added the agent in? Each profile has its own agents and its own port.
- **Did you change the port, or make a new key?** Connect the agent again with what **New key** gives you.
- **Claude Desktop** reads its file only as it starts. Quit it from its icon by the clock, and open it again.
- **It connects, but says agents are paused:** turn off **Pause agents**.
