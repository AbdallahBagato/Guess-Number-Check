# ---- build stage: full JDK + Maven to compile .java → .class → .jar ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Copy pom.xml FIRST and resolve deps — Docker caches this layer when
# pom.xml doesn't change. Rebuilding on code-only edits skips redownload.
COPY pom.xml .
RUN mvn -B dependency:go-offline

# Now copy source and build. Tests run in CI, not inside the image.
COPY src ./src
RUN mvn -B package -DskipTests

# ---- runtime stage: JRE only, no Maven, no .java files ----
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

COPY --from=build /app/target/stats-service.jar app.jar

EXPOSE 4003
USER nobody
ENTRYPOINT ["java", "-jar", "app.jar"]
