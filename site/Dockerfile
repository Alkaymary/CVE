FROM node:20-alpine

WORKDIR /site
COPY index.html styles.css app.js server.mjs scene.js gsap.min.js MotionPathPlugin.min.js ./

ENV NODE_ENV=production \
    PORT=8080

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=4s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8080/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

USER node
CMD ["node", "server.mjs"]
