Undo the last commit and keep the changes staged.

1. Reset the branch one commit back:

   ```sh
   git reset --soft HEAD~1
   ```

2. Check that the files are still staged:

   ```sh
   git status
   ```

Next: commit again with the corrected message.
