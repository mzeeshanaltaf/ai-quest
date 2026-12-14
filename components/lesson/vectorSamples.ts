/**
 * The vector database code lesson I8 shows. Operators, settings and client calls come from
 * `data/facts.ts`, so a change there changes the lesson.
 */
import { FACTS } from "@/data/facts";

const pg = FACTS.vectorStores.pgvector.code;
const qd = FACTS.vectorStores.qdrant.code;

export const PGVECTOR_QUERY = `CREATE TABLE chunks (
  id text PRIMARY KEY,
  doc_id text, access text, status text,
  body text,
  embedding ${pg.columnType}  -- your model's size
);
CREATE INDEX ON chunks USING ${pg.indexMethod} (embedding ${pg.cosineOpClass});

SET ${pg.breadthSetting} = 100;  -- search breadth
SELECT id, body, embedding ${pg.cosineOperator} $1 AS distance
FROM chunks
WHERE access = ANY($2) AND status = 'current'
ORDER BY embedding ${pg.cosineOperator} $1
LIMIT 5;`;

export const QDRANT_QUERY = `hits = client.${qd.query}(
    collection_name="chunks",
    query=question_vector,
    ${qd.filterArgument}=models.Filter(must=[
        models.FieldCondition(
            key="access", match=models.MatchAny(any=allowed)),
        models.FieldCondition(
            key="status", match=models.MatchValue(value="current")),
    ]),
    search_params=models.SearchParams(${qd.breadthParameter}=100),
    limit=5,
)`;

export const QDRANT_REPLACE = `client.${qd.delete}(
    collection_name="chunks",
    points_selector=models.${qd.byFilter}(filter=models.Filter(must=[
        models.FieldCondition(
            key="doc_id", match=models.MatchValue(value=doc_id)),
    ])),
)
client.${qd.upsert}(collection_name="chunks", points=new_points)`;
