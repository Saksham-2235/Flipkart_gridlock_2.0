FROM python:3.10-slim

WORKDIR /app

# Install compilation dependencies needed for machine learning models
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy both requirements files
COPY requirements.txt ml_requirements.txt ./

# Install everything from both files to ensure no packages are skipped
RUN pip install --no-cache-dir -r requirements.txt
RUN pip install --no-cache-dir -r ml_requirements.txt

# Copy the rest of your teammates' backend source code files
COPY . .

# Expose the API port and run FastAPI via Uvicorn wrapper
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]