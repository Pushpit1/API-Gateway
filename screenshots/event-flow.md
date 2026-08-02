```mermaid
flowchart LR

A[User Service]

B[RabbitMQ Exchange]

C[product.user.created Queue]

D[Product Service]

E[Retry Queue]

F[Dead Letter Queue]

A -->|Publish user.created| B

B --> C

C --> D

D -->|Success| C

D -->|Failure| E

E -->|Retry| C

E -->|Still Fails| F
```