import {defineConfig} from 'vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({publicDir:"images/app",plugins:[tailwindcss()],server:{fs:{deny:['**/.env*','**/.git/**','**/workspace.*','**/operations.*']},proxy:{'/api':'http://127.0.0.1:8018'}}})

