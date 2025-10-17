# Spotify GitHub Profile

Dynamically showcases your live Spotify listening activity on your GitHub profile with a stylish, customizable card. This service is hosted on Render and kept active 24/7 using a health check monitor.

<br>

<p align="center"> 
 <a href="https://spotify-github-profile.onrender.com/api/login"> <img src="./img/btn-spotify.png" width="%100" alt="Login with Spotify"> </a> 
</p>



## ✨ Features

  * **Live Activity**: The card updates to show what you're listening to in near real-time.
  * **Two Awesome Themes**: Choose between a sleek `elite` theme or a customizable `classic` theme.
  * **Highly Customizable**: Tailor the colors of the `classic` theme to perfectly match your GitHub profile's aesthetic.
  * **Easy Setup**: Get your card up and running in just a couple of minutes.
  * **Reliable**: Deployed on Render and monitored to ensure it's always online.

## 🎨 Previews

### Elite Theme

<p align="center"> 
 <a href="https://spotify-github-profile.onrender.com/api/login"> <img src="./img/EliteTheme.svg" width="%100" alt="Elite Theme"> </a> 
</p>


### Classic Theme

<p align="center"> 
 <a href="https://spotify-github-profile.onrender.com/api/login"> <img src="./img/ClassicTheme.svg" width="%100" alt="Classic Theme"> </a> 
</p>

## 🚀 How to Use

Follow these four simple steps to add the Spotify card to your profile:

**1. Authorize with Spotify**

  - Click the **"Login with Spotify"** button at the top of this README.
  - You will be redirected to Spotify to grant permission for the application to view your current listening activity.

**2. Get Your User ID (UID)**

  - After successful authorization, you will be redirected to a page displaying your unique `userId`. Copy this ID.
  - (Your ID is: `31lmzhpy2migtudcggvvnrrth73y`)

**3. Generate the Markdown Code**

  - Copy the following Markdown snippet. It has already been pre-filled with your User ID.
    ```markdown
    [![My Spotify Now Playing](https://spotify-github-profile.onrender.com/card?uid=31lmzhpy2migtudcggvvnrrth73y)](https://open.spotify.com/)
    ```

**4. Add to Your GitHub Profile**

  - Go to your special GitHub repository that has the same name as your username (`your-username/your-username`).
  - Edit the `README.md` file in that repository.
  - Paste the Markdown code snippet wherever you'd like the card to appear.
  - Save the changes, and the card will now be visible on your profile\!

## 🔧 Customization Options

You can customize the appearance of your card by adding query parameters to the URL.

### General Options (Applies to all themes)

| Parameter | Description                                                         | Example                               |
| :-------- | :------------------------------------------------------------------ | :------------------------------------ |
| `uid`     | **(Required)** Your unique Spotify User ID obtained after logging in. | `&uid=31lmzhpy2migtudcggvvnrrth73y` |

### Elite Theme Options

| Parameter | Description                                     | Default | Example         |
| :-------- | :---------------------------------------------- | :------ | :-------------- |
| `theme`   | Sets the card's theme to `elite`.               | `classic` | `&theme=elite`    |
| `logo`    | Toggles the Spotify logo. (`true` or `false`) | `true`  | `&logo=false`   |

*Example URL for a logo-free Elite theme:*
`https://spotify-github-profile.onrender.com/card?uid=...&theme=elite&logo=false`

### Classic Theme Options

| Parameter | Description                                                               | Default  | Example         |
| :-------- | :------------------------------------------------------------------------ | :------- | :-------------- |
| `logo`    | Toggles the Spotify logo. (`true` or `false`)                           | `true`   | `&logo=false`   |
| `bg`      | Background color (HEX code without '\#').                                  | `212121` | `&bg=f5f5f5`    |
| `border`  | Border color (HEX code without '\#').                                      | `535353` | `&border=e0e0e0`|
| `color`   | Text color for the "Not playing" message (HEX code without '\#').          | `fff`    | `&color=000`    |

*Example URL for a light-mode Classic theme:*
`https://spotify-github-profile.onrender.com/card?uid=...&bg=f5f5f5&border=e0e0e0&color=000`

## 🛠️ Self-Hosting & Development

If you prefer to host this project on your own server:

**Prerequisites:**

  * Node.js (v18 or higher)
  * A Redis instance (local or cloud)

**1. Clone the Repository:**
` bash git clone https://github.com/your-username/spotify-github-profile.git cd spotify-github-profile  `

**2. Install Dependencies:**
` bash npm install  `

**3. Set up a Spotify Developer App:**
\- Go to the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard/applications) and create a new application.
\- Copy your `CLIENT_ID` and `CLIENT_SECRET`.
\- In the app settings, add `http://localhost:3000/api/callback` to the "Redirect URIs".

**4. Configure Environment Variables:**
\- Create a `.env` file in the root directory and fill it with your credentials:
\`\`\`env
\# Credentials from your Spotify Developer App
CLIENT\_ID=YOUR\_SPOTIFY\_CLIENT\_ID
CLIENT\_SECRET=YOUR\_SPOTIFY\_CLIENT\_SECRET

````
  # Development URLs
  APP_URL=http://localhost:3000
  REDIRECT_URI=http://localhost:3000/api/callback

  # Connection string for your Redis instance
  REDIS_URL=redis://localhost:6379

  # Port for the server
  PORT=3000
  ```
````

**5. Start the Development Server:**
` bash npm run dev  `
The application will now be running at `http://localhost:3000`.

## 💻 Technology Stack

  * **Backend:** Node.js with Fastify
  * **Language:** TypeScript
  * **Data Storage:** Redis is used for caching user sessions and access tokens.
  * **Deployment:** Hosted on Render.

## 🌟 Support

If you found this project helpful, please consider leaving a 🌟 star. Thank you!

<p align="center"\>
<img src="https://spotify-github-profile.onrender.com/card?uid=31lmzhpy2migtudcggvvnrrth73y&theme=elite" alt="Elite Theme Preview"/\>
</p\>

- [My Discord Profile](https://discord.com/users/852103749228036136)

- If you find any errors, you can contact luppux
<br> </br>
<p align="center">
  <a href="https://discord.gg/luppux" target="_blank">
    <img src="https://api.weblutions.com/discord/invite/luppux/" alt="Discord Banner">
  </a>
</p>
