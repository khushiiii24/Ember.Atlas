import {defineConfig} from 'vite'
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({plugins:[tailwindcss()],server:{fs:{deny:['**/.env*','**/.git/**','**/workspace.*','**/operations.*']},proxy:{'/api':'http://127.0.0.1:8018'}}})

