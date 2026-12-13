# The Exchange

The website for **The Exchange**, a magazine of the IBA community at the University of Dhaka.

It currently holds **five design concepts** for the team to choose from. Open `index.html` (or the live link, once it is set up) and click through them. A small bar at the bottom of each concept lets you jump between them.

---

## How the three of us work on this together

Nobody here needs to code. Each of us talks to our own Claude, and Claude makes the changes. This repository (the "repo") is the shared folder that keeps everyone's work in one place and remembers every version.

### One-time setup (each person, about 5 minutes)

1. **Make a free GitHub account** at github.com.
2. **Get added to the repo.** The owner opens the repo on GitHub, goes to **Settings → Collaborators → Add people**, and enters your GitHub username. Accept the email invite.
3. **Connect GitHub to Claude.** Go to claude.ai/code, sign in, and connect your GitHub account when asked. Allow access to this repository.

### Every time you want to change something

1. Go to **claude.ai/code** and start a new session with **this repository** selected.
2. Say what you want in plain words. For example:
   - "Add a new essay called *The Price of a Degree* by Farhan Ahmed, BBA 29."
   - "Make the About page shorter."
   - "In the Folio design, make the homepage headline bigger."
   - "Paste this Google Form link into the Submit page: …"
3. Claude makes the change on its own **branch** (a private draft copy), checks how it looks, and opens a **pull request** (a proposal to update the real site).
4. **Someone else on the team looks at the pull request** on GitHub and clicks **Merge** if it looks good. Then it goes live.

This way nobody overwrites anyone else's work, and every change can be undone.

### The rules Claude follows

Every Claude that opens this repo first reads [`CLAUDE.md`](CLAUDE.md). That file tells it how the site is built, the design rules (clean, minimal, premium), and the workflow above. If you want all our Claudes to behave differently, change that file.

---

## Where things are

| What | Where |
|---|---|
| All the words: articles, intro, About text, contact email, Google Form link | `assets/content.js` |
| The five designs | `designs/01-folio` to `designs/05-quarterly` |
| The page that lists the concepts | `index.html` |

## Putting the site online (free)

1. On GitHub, open the repo, then **Settings → Pages**.
2. Under "Build and deployment", choose **Deploy from a branch**, branch **main**, folder **/ (root)**. Save.
3. After a minute, the site is live at `https://<owner>.github.io/the-exchange/`. A custom domain can be added on the same page later.

## Status

- [x] Five design concepts
- [ ] Choose one design
- [ ] Decide: Google Form, on-site form, or both
- [ ] Real content for Issue 1
- [ ] Real photography
- [ ] Custom domain
