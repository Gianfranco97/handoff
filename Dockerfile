FROM python:3.13-slim
WORKDIR /app
RUN pip install --no-cache-dir gunicorn==27.0.1 && mkdir /data && chown 10001:10001 /data
COPY server.py hosted.py seed.py index.html app.js styles.css hills.svg ./
USER 10001:10001
ENV PYTHONDONTWRITEBYTECODE=1
EXPOSE 3000
CMD ["gunicorn","--no-control-socket","--bind","0.0.0.0:3000","--workers","1","--threads","2","--timeout","90","hosted:production()"]
