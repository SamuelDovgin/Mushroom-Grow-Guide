---
name: publish-guide-changes
description: Make new or substantially updated Mushroom Grow Guide resources easy to find from the homepage, then verify, commit, and push each completed repository change by default.
---

# Publish guide changes

1. Identify the main thing a reader should open after the change. For a new or substantially updated guide section, tool, card, or research resource, start the navigation update on the homepage in `home.js`. Add a direct link to the most specific stable route or section using the site's existing links. Use **Quick links** for major additions and the relevant **Pick a topic** card or guide stop for narrower updates. Reuse or update a homepage link if it already takes readers directly to the destination. Internal changes and minor fixes can skip the homepage update.
2. Verify that the link appears on the rendered homepage and opens the intended page or section. Run the checks relevant to the change. For site changes, use `npm run check` and `npm test`.
3. Commit each completed, verified change together with its homepage link, when applicable. Include only the work for that change and preserve unrelated edits and staged files. Push the commit to the branch's configured upstream by default, unless the user asks to keep it local. Check that the upstream received the commit. If the push is blocked, report the reason and the local commit. Use regular pushes and avoid overwriting remote history.
