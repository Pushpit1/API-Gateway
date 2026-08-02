```mermaid
flowchart LR

A[Client]

B[Nginx]

C[API Gateway]

D[JWT Authentication]

E[RBAC Authorization]

F[Redis Cache]

G[User Service]

H[PostgreSQL]

I[JSON Response]

A --> B
B --> C
C --> D
D --> E
E --> F
F --> G
G --> H
H --> G
G --> I
I --> C
C --> B
B --> A
```