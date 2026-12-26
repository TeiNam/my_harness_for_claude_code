# README 히어로 GIF. 레포 루트에서 실행: vhs docs/assets/demo.tape
# 임시 HOME 에 설치하므로 실제 ~/.claude 는 바뀌지 않는다.
Output docs/assets/demo.gif

Set Shell "bash"
Set FontSize 17
Set Width 960
Set Height 560
Set Padding 20
Set Framerate 12
Set Theme "Catppuccin Mocha"
Set TypingSpeed 45ms

Hide
Type `D=$(cd "$(mktemp -d /tmp/harness.XXXX)" && pwd -P) && mkdir -p "$D/.claude" "$D/my_harness" && git archive HEAD | tar -x -C "$D/my_harness" && export HOME="$D" && unset CLAUDE_HOME CLAUDE_CONFIG_DIR && cd "$D/my_harness" && PS1='$ ' && clear`
Enter
Sleep 2s
Show

Type "./install.sh"
Sleep 400ms
Enter
Sleep 1500ms
Space
Sleep 500ms
Down
Sleep 250ms
Down
Sleep 250ms
Down
Sleep 400ms
Space
Sleep 1s
Enter
Sleep 900ms
Space
Sleep 300ms
Down
Sleep 300ms
Space
Sleep 800ms
Enter
Sleep 900ms
Space
Sleep 300ms
Down
Sleep 300ms
Space
Sleep 800ms
Enter
Sleep 3s
Enter
Sleep 500ms
Enter
Sleep 2s
Hide
Type "clear"
Enter
Show
Type "npm run -s check-drift"
Sleep 300ms
Enter
Sleep 3s
Hide
Type `cd / && rm -rf "$D"`
Enter
Sleep 500ms
