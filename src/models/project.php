<?php

class Project
{
    private PDO $pdo;

    public function __construct(PDO $pdo)
    {
        $this->pdo = $pdo;
    }

    public function criar(
        string $nome,
        ?string $descricao,
        int $userId
    ): array {

        $sql = "
            INSERT INTO projects (nome, descricao, user_id)
            VALUES (:nome, :descricao, :user_id)
            RETURNING id, nome, descricao, status, user_id,
                      created_at, updated_at
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            'nome' => $nome,
            'descricao' => $descricao,
            'user_id' => $userId
        ]);

        $projeto = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$projeto) {
            throw new RuntimeException('Não foi possível criar o projeto.');
        }

        return $projeto;
    }

    public function listar(int $userId): array
{
    $sql = "
        SELECT
            p.id,
            p.nome,
            p.descricao,
            p.status,
            p.user_id,
            p.created_at,
            p.updated_at,
            COUNT(t.id) AS total_tarefas,
            COUNT(t.id) FILTER (
                WHERE t.status = 'concluido'
            ) AS tarefas_concluidas
        FROM projects p
        LEFT JOIN tasks t ON t.project_id = p.id
        WHERE p.user_id = :user_id
        GROUP BY p.id
        ORDER BY p.created_at DESC, p.id DESC
    ";

    $stmt = $this->pdo->prepare($sql);

    $stmt->execute([
        'user_id' => $userId
    ]);

    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

    public function buscarPorId(int $id, int $userId): ?array
    {
        $sql = "
            SELECT id, nome, descricao, status, user_id,
                   created_at, updated_at
            FROM projects
            WHERE id = :id AND user_id = :user_id
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            'id' => $id,
            'user_id' => $userId
        ]);

        $projeto = $stmt->fetch(PDO::FETCH_ASSOC);

        return $projeto ?: null;
    }

    public function atualizar(
        int $id,
        int $userId,
        string $nome,
        ?string $descricao
    ): ?array {

        $sql = "
            UPDATE projects
            SET nome = :nome,
                descricao = :descricao,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :id AND user_id = :user_id
            RETURNING id, nome, descricao, status, user_id,
                      created_at, updated_at
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            'nome' => $nome,
            'descricao' => $descricao,
            'id' => $id,
            'user_id' => $userId
        ]);

        $projeto = $stmt->fetch(PDO::FETCH_ASSOC);

        return $projeto ?: null;
    }

    public function deletar(int $id, int $userId): bool
    {
        $sql = "
            DELETE FROM projects
            WHERE id = :id AND user_id = :user_id
        ";

        $stmt = $this->pdo->prepare($sql);

        $stmt->execute([
            'id' => $id,
            'user_id' => $userId
        ]);

        return $stmt->rowCount() > 0;
    }
}