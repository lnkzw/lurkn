# Changelog

What changed in each release, newest first, for the people who install Lurkn.

## [Unreleased]

## [0.2.0-alpha.1]

Lurkn is written anew, as one native program without a web view. This is an alpha for Linux on
x86_64. Please read [SECURITY.md](SECURITY.md) before you log in: the cryptography it uses has not
been audited. The first start takes over the settings of an earlier Lurkn.

### New

- A list of channels on the left or on the right, with names or pictures only. In a narrow
  window it turns into pictures by itself. A right click changes it.
- The channel search offers the channels you opened lately without following them.
- Drafts, reading place and chat of the last channels are still there when you come back.
- After a raid Lurkn goes along, and one click leads back to where you were.
- Settings in six parts, with a search and a preview of the chat.
- Emoji in colour, in chat and where you type.
- Whispers and moderation can be allowed later, without logging out.
- The live chat of a YouTube stream beside the one of a channel, for reading: type `/yt @name`
  once, and it joins in whenever they are live. Streamers who are
  live on both are offered by themselves where Lurkn can tell that both channels are theirs. An experiment: it needs a free API key of your own, and new messages
  are fetched every ten seconds and shown evenly spread. The browser chat and the OBS overlay have
  them too.
- Activity of every channel you read lately in one list.
- Chat beside the player in the browser has its own font, size, width and side, set right there. It
  connects again by itself after Lurkn restarts.
- `lurkn ctl` for scripts and `lurkn mcp` for AI agents can read chat and change settings, once you
  allow it. They cannot write in chat.
- English, German, French, Spanish, Italian and Russian.

### Gone

- Chat floating over the video. Twitch does not allow anything over its player.
- Windows and macOS, for now.

### Known gaps

- Emoji need a font with pictures, such as Noto Color Emoji. Without one they show as a box.
- No screen reader support, and no input methods on Wayland.

## [0.1.2] and earlier

The original Lurkn, built with Tauri. Its code and changes are in the branch `tauri`.
