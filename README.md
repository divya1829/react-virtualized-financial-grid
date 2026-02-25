# High Performance Virtualized Data Grid

## Overview
This project implements a high-performance virtualized data grid capable of rendering 1,000,000 financial records smoothly using manual virtualization (windowing).

## Features
- Virtual scrolling (manual implementation)
- Sorting (Amount column)
- Merchant filtering with debounce
- Quick status filters
- Row selection (single + multi)
- Cell editing
- Column pinning
- Debug performance panel (FPS, rows rendered, scroll position)
- Dockerized deployment


## Dataset Note
The 1,000,000 row dataset is not committed due to GitHub file size limits.
Run the following command to generate it locally:

npm run generate-data

## Run Locally
npm install  
npm run generate-data  
npm run dev  

## Docker Run
docker-compose up --build  

Open: http://localhost:8080

## Tech
React + Vite + Manual Virtualization + Docker