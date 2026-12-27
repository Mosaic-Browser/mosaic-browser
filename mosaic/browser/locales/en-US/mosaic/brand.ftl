# The browser's name, as the other files say it ({ -brand-name }): a
# term, not translated, nor shown by itself. (No message may share a
# term's name: Fluent takes them for the same.)

-brand-name = Mosaic Browser

# The system the browser runs on, by name: for a text that's true on both, with
# only the name to change. (Where more than that differs: a select, in the text.)
-brand-system =
    { PLATFORM() ->
        [linux] Linux
       *[other] Windows
    }
