FROM ubuntu:22.04

# Install dependencies
RUN apt-get update && apt-get install -y \
    build-essential \
    cmake \
    nlohmann-json3-dev \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy source files
COPY cpp /app

# Create build directory and build
RUN mkdir -p build && \
    cd build && \
    cmake .. && \
    cmake --build . --config Release

# Expose port
EXPOSE 3001

# Run the server
CMD ["./bin/hospital_queue_backend", "3001"]
