# Tebulink - AI-Powered Sugarcane Disease Detection

Tebulink is a web application that helps sugarcane farmers detect and manage plant diseases using artificial intelligence. This project is built with Next.js, TypeScript, Tailwind CSS, and NextAuth.js for authentication.

## Features

- **AI-Powered Disease Detection**: Upload images of sugarcane plants to detect diseases.
- **Real-time Analytics**: Monitor your farm's health with comprehensive analytics.
- **Mobile-Friendly**: Access the platform from any device.
- **Google Authentication**: Secure sign-in with Google accounts.
- **Multi-language Support**: Supports multiple languages with i18n.
- **Responsive Design**: Works on desktop, tablet, and mobile devices.

## Prerequisites

- Node.js 14.6.0 or later
- npm or yarn
- Google OAuth credentials (for authentication)

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/tebulink.git
   cd tebulink
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn
   ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory and add the following:
   ```
   # Google OAuth
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   
   # NextAuth
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_nextauth_secret
   ```

   To generate a secure `NEXTAUTH_SECRET`, you can use:
   ```bash
   openssl rand -base64 32
   ```

4. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

   Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

5. **Build for production**
   ```bash
   npm run build
   # or
   yarn build
   ```

   Then start the production server:
   ```bash
   npm start
   # or
   yarn start
   ```

## Google OAuth Setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Navigate to "APIs & Services" > "Credentials"
4. Click "Create Credentials" and select "OAuth client ID"
5. Configure the consent screen if prompted
6. Select "Web application" as the application type
7. Add the following authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `http://localhost:3000/auth/callback/google` (if using a custom sign-in page)
8. Copy the Client ID and Client Secret to your `.env.local` file

## Project Structure

```
teublink/
├── public/                 # Static files
│   └── images/             # Image assets
├── src/
│   ├── app/                # App router pages
│   │   ├── api/            # API routes
│   │   ├── auth/           # Authentication pages
│   │   ├── globals.css     # Global styles
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Home page
│   ├── components/         # Reusable components
│   │   ├── CTA.tsx         # Call-to-action section
│   │   ├── Contact.tsx     # Contact form
│   │   ├── Features.tsx    # Features section
│   │   ├── Footer.tsx      # Footer component
│   │   ├── Hero.tsx        # Hero section
│   │   ├── HowItWorks.tsx  # How it works section
│   │   ├── Navbar.tsx      # Navigation bar
│   │   └── Testimonials.tsx # Testimonials section
│   └── lib/                # Utility functions
│       └── auth.ts         # Authentication configuration
├── .env.local             # Environment variables
├── next.config.js         # Next.js configuration
├── package.json           # Project dependencies
├── postcss.config.js      # PostCSS configuration
└── tailwind.config.js     # Tailwind CSS configuration
```

## Technologies Used

- [Next.js](https://nextjs.org/) - React framework for server-rendered applications
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [NextAuth.js](https://next-auth.js.org/) - Authentication for Next.js
- [React Hook Form](https://react-hook-form.com/) - Form handling
- [AOS (Animate On Scroll)](https://michalsnik.github.io/aos/) - Scroll animations

## Contributing

1. Fork the repository
2. Create a new branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Unsplash](https://unsplash.com/) for beautiful images
- [Heroicons](https://heroicons.com/) for icons
- [Tailwind UI](https://tailwindui.com/) for UI components
