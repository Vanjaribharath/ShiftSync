FROM maven:3.9.6-eclipse-temurin-21-alpine AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
RUN mvn clean package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S shiftsync && adduser -S shiftsync -G shiftsync
COPY --from=builder /app/target/shiftsync-backend-*.jar app.jar
RUN chown shiftsync:shiftsync app.jar
USER shiftsync
EXPOSE 8080
ENTRYPOINT ["java","-Djava.security.egd=file:/dev/./urandom","-jar","app.jar"]
