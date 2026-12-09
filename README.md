# gavenrobertson.dev

## Site versions

Every version of the site lives in `src/sites/` and is code-split, so visitors only download the one they see:

| Key        | What it is                                                        | Folder                 |
|------------|-------------------------------------------------------------------|------------------------|
| `lit`      | **Lit** (default): dark and clean, pale-lime glow, cursor light trail, Webfoot section | `src/sites/lit` |
| `workstation` | **Workstation**: scroll to build a PC in 3D, load projects from CDs | `src/sites/workstation` |
| `toybox`   | **Cartoon**: the same story as chunky cartoon toys (SVG, no three.js) | `src/sites/toybox`    |
| `gavennet` | **GavenNET Lab**: network-engineer take, rack a lab and patch VLANs | `src/sites/gavennet`  |
| `classic`  | The original site                                                  | `src/sites/classic`   |

- **Default design**: `PRIMARY_SITE` in `src/siteConfig.js`.
- **Style button** (bottom-left, `src/switcher/`): visitors swap between the designs listed in `SCHEMES`, behind a loading screen themed for each design. Their pick is remembered.
- **Preview any version** with `?site=<key>`, e.g. `/?site=gavennet`.
- The three.js portal in the bottom-right corner (`src/portal/`) switches between the current design and the classic site; the choice is remembered in `localStorage`.
- Both retro designs share their UI pieces and styles in `src/sites/retro/` (edit projects in `src/sites/retro/projects.js`). Their Blender models are in `public/models/`. Shared copy (build steps, skills, experience) lives in `src/sites/workstation/content.js`.

---

# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
