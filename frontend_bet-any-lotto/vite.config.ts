import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/static/frontend", // important for Django + SPA at /
  resolve: {
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json'],
    alias: {
      'vaul@1.1.2': 'vaul',
      'sonner@2.0.3': 'sonner',
      'recharts@2.15.2': 'recharts',
      'react-resizable-panels@2.1.7': 'react-resizable-panels',
      'react-hook-form@7.55.0': 'react-hook-form',
      'react-day-picker@8.10.1': 'react-day-picker',
      'next-themes@0.4.6': 'next-themes',
      'lucide-react@0.487.0': 'lucide-react',
      'input-otp@1.4.2': 'input-otp',
      'figma:asset/ec9141a2fb78da64a7d122701f7402ff367746de.png': path.resolve(__dirname, './src/assets/ec9141a2fb78da64a7d122701f7402ff367746de.png'),
      'figma:asset/99317cf3cfbc7bb5495d92b3f832cb854b07a1be.png': path.resolve(__dirname, './src/assets/99317cf3cfbc7bb5495d92b3f832cb854b07a1be.png'),
      'figma:asset/7f2ff9a4e4322f37cadccb37e81627f8338d03a2.png': path.resolve(__dirname, './src/assets/7f2ff9a4e4322f37cadccb37e81627f8338d03a2.png'),
      'figma:asset/77540441305bba57d57fb61a1ede2b8865c48d22.png': path.resolve(__dirname, './src/assets/77540441305bba57d57fb61a1ede2b8865c48d22.png'),
      'figma:asset/5292b1c739579c7cafcc908219efe75b3086a174.png': path.resolve(__dirname, './src/assets/5292b1c739579c7cafcc908219efe75b3086a174.png'),
      'figma:asset/49ddad3e4da05b3c01eb9ee191be6c306c67b9a6.png': path.resolve(__dirname, './src/assets/49ddad3e4da05b3c01eb9ee191be6c306c67b9a6.png'),
      'figma:asset/33f5f72e22ef615bf133d84f8b94e36b4ec6f63a.png': path.resolve(__dirname, './src/assets/33f5f72e22ef615bf133d84f8b94e36b4ec6f63a.png'),
      'figma:asset/30c46b6e6a5129bc3b497177c11e175c388aac8d.png': path.resolve(__dirname, './src/assets/30c46b6e6a5129bc3b497177c11e175c388aac8d.png'),
      'figma:asset/00806dc7643e000c22283798556efca98932977c.png': path.resolve(__dirname, './src/assets/00806dc7643e000c22283798556efca98932977c.png'),
      'embla-carousel-react@8.6.0': 'embla-carousel-react',
      'cmdk@1.1.1': 'cmdk',
      'class-variance-authority@0.7.1': 'class-variance-authority',
      '@radix-ui/react-tooltip@1.1.8': '@radix-ui/react-tooltip',
      '@radix-ui/react-toggle@1.1.2': '@radix-ui/react-toggle',
      '@radix-ui/react-toggle-group@1.1.2': '@radix-ui/react-toggle-group',
      '@radix-ui/react-tabs@1.1.3': '@radix-ui/react-tabs',
      '@radix-ui/react-switch@1.1.3': '@radix-ui/react-switch',
      '@radix-ui/react-slot@1.1.2': '@radix-ui/react-slot',
      '@radix-ui/react-slider@1.2.3': '@radix-ui/react-slider',
      '@radix-ui/react-separator@1.1.2': '@radix-ui/react-separator',
      '@radix-ui/react-select@2.1.6': '@radix-ui/react-select',
      '@radix-ui/react-scroll-area@1.2.3': '@radix-ui/react-scroll-area',
      '@radix-ui/react-radio-group@1.2.3': '@radix-ui/react-radio-group',
      '@radix-ui/react-progress@1.1.2': '@radix-ui/react-progress',
      '@radix-ui/react-popover@1.1.6': '@radix-ui/react-popover',
      '@radix-ui/react-navigation-menu@1.2.5': '@radix-ui/react-navigation-menu',
      '@radix-ui/react-menubar@1.1.6': '@radix-ui/react-menubar',
      '@radix-ui/react-label@2.1.2': '@radix-ui/react-label',
      '@radix-ui/react-hover-card@1.1.6': '@radix-ui/react-hover-card',
      '@radix-ui/react-dropdown-menu@2.1.6': '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-dialog@1.1.6': '@radix-ui/react-dialog',
      '@radix-ui/react-context-menu@2.2.6': '@radix-ui/react-context-menu',
      '@radix-ui/react-collapsible@1.1.3': '@radix-ui/react-collapsible',
      '@radix-ui/react-checkbox@1.1.4': '@radix-ui/react-checkbox',
      '@radix-ui/react-avatar@1.1.3': '@radix-ui/react-avatar',
      '@radix-ui/react-aspect-ratio@1.1.2': '@radix-ui/react-aspect-ratio',
      '@radix-ui/react-alert-dialog@1.1.6': '@radix-ui/react-alert-dialog',
      '@radix-ui/react-accordion@1.2.3': '@radix-ui/react-accordion',
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: "../BetAnyLotto/static/frontend",
    emptyOutDir: true,
    manifest: false, // optional, keep simple unless you need it
  },
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    }
  }
}
)

