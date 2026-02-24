# PostGIS Implementation Guide

This guide defines when and how to use PostGIS in Trust Node, including installation, migration, query patterns, indexing, and operational checks.

## Why PostGIS

PostGIS gives database-native geospatial operations that are hard to do correctly in app code:

1. Accurate distance and radius queries (`ST_Distance`, `ST_DWithin`)
2. Geofence checks (`ST_Contains`, `ST_Intersects`)
3. Fast nearest-neighbor search with spatial indexes (GiST/SP-GiST)
4. Better performance and consistency than loading many points and filtering in Node

For this project, PostGIS directly supports rider selection, hub/store coverage checks, and location-aware analytics.

## Where It Fits in Current Schema

Current schema stores coordinates as numeric fields:

- `Hub.latitude`, `Hub.longitude`
- `Store.latitude`, `Store.longitude`
- `Customer.latitude`, `Customer.longitude`
- `TripLocation.latitude`, `TripLocation.longitude`

This works for basic storage, but PostGIS columns should be added for spatial operations.

## Recommended Spatial Columns

Use SRID `4326` consistently.

1. Point locations (distance/radius queries):
   - `geography(Point, 4326)` for meter-based distance calculations
2. Geofence boundaries (zone/hub polygons):
   - `geometry(Polygon, 4326)` or `geometry(MultiPolygon, 4326)`

Suggested additions:

- `hubs.location` (`geography(Point,4326)`)
- `stores.location` (`geography(Point,4326)`)
- `customers.location` (`geography(Point,4326)`)
- `trip_locations.location` (`geography(Point,4326)`)
- optional: `zones.geofence` (`geometry(MultiPolygon,4326)`)

## Installation

### 1. PostgreSQL extension

Run once per database:

```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

Verify:

```sql
SELECT postgis_full_version();
```

### 2. Docker option

Use official image:

- `postgis/postgis:<postgres_major>-<postgis_major>`
- Example: `postgis/postgis:16-3.4`

### 3. Ubuntu package option

Install matching Postgres/PostGIS packages from OS repositories for your DB major version.

Example package names (version may vary by distro):

- `postgresql-16`
- `postgresql-16-postgis-3`

## Prisma Integration Notes

PostGIS types/functions are used through migrations and raw SQL.

1. Keep normal Prisma scalar fields for non-spatial CRUD.
2. Add spatial columns via SQL migrations.
3. Query spatial logic with `prisma.$queryRaw`/`$executeRaw` using parameterized values.

Example model mapping if needed:

```prisma
model Store {
  id        BigInt  @id @default(autoincrement())
  latitude  Float
  longitude Float
  location  Unsupported("geography(Point,4326)")?
}
```

## Migration Strategy (Safe Rollout)

1. Add nullable `location` columns.
2. Backfill from existing `longitude`/`latitude`.
3. Add spatial indexes.
4. Deploy reads using spatial columns behind feature flag (`POSTGIS_ENABLED`).
5. Validate parity (new vs old query results).
6. Make `location` required if ready.
7. Keep old numeric columns for compatibility or remove in final cleanup migration.

Backfill example:

```sql
UPDATE stores
SET location = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography
WHERE location IS NULL
  AND longitude IS NOT NULL
  AND latitude IS NOT NULL;
```

## Query Patterns

### 1. Nearest riders

```sql
SELECT
  r.id,
  ST_Distance(r.location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) AS distance_m
FROM riders r
WHERE ST_DWithin(r.location, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)
ORDER BY distance_m ASC
LIMIT $4;
```

### 2. Point-in-zone geofence

```sql
SELECT z.id
FROM zones z
WHERE ST_Contains(z.geofence, ST_SetSRID(ST_MakePoint($1, $2), 4326));
```

### 3. Hub radius coverage

```sql
SELECT h.id
FROM hubs h
WHERE ST_DWithin(
  h.location,
  ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
  h.radius
);
```

## Usage in Code (Prisma + Raw SQL)

Use Prisma raw queries for PostGIS functions.

### 1. Insert geolocation

```ts
await prisma.$executeRaw`
  INSERT INTO "Location" ("name", "coords")
  VALUES ('Cairo', ST_SetSRID(ST_MakePoint(31.2357, 30.0444), 4326));
`;
```

### 2. Query nearest locations

```ts
const result = await prisma.$queryRaw`
  SELECT
    *,
    ST_Distance(
      "coords",
      ST_SetSRID(ST_MakePoint(31.2, 30.0), 4326)
    ) AS "distance"
  FROM "Location"
  ORDER BY "distance"
  LIMIT 10;
`;
```

### 3. Add spatial index (required)

```sql
CREATE INDEX IF NOT EXISTS idx_location_coords_gist
ON "Location"
USING GIST ("coords");
```

## TypeScript Service Example (Typed)

```ts
import prisma from '@/apps/prisma';

export type LocationRow = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
};

export type NearestLocationRow = LocationRow & {
  distanceM: number;
};

export type CreateLocationInput = {
  name: string;
  latitude: number;
  longitude: number;
};

export type FindNearestInput = {
  latitude: number;
  longitude: number;
  radiusM: number;
  limit?: number;
};

class LocationService {
  async createLocation(input: CreateLocationInput): Promise<void> {
    await prisma.$executeRaw`
      INSERT INTO "Location" ("name", "latitude", "longitude", "coords")
      VALUES (
        ${input.name},
        ${input.latitude},
        ${input.longitude},
        ST_SetSRID(ST_MakePoint(${input.longitude}, ${input.latitude}), 4326)
      );
    `;
  }

  async findNearestLocations(input: FindNearestInput): Promise<NearestLocationRow[]> {
    const limit = input.limit ?? 10;

    const rows = await prisma.$queryRaw<NearestLocationRow[]>`
      SELECT
        l."id",
        l."name",
        l."latitude",
        l."longitude",
        ST_Distance(
          l."coords"::geography,
          ST_SetSRID(ST_MakePoint(${input.longitude}, ${input.latitude}), 4326)::geography
        ) AS "distanceM"
      FROM "Location" l
      WHERE ST_DWithin(
        l."coords"::geography,
        ST_SetSRID(ST_MakePoint(${input.longitude}, ${input.latitude}), 4326)::geography,
        ${input.radiusM}
      )
      ORDER BY "distanceM" ASC
      LIMIT ${limit};
    `;

    return rows;
  }
}

export default new LocationService();
```

Notes:

1. Use parameterized template values (`${...}`) only, never string-concatenated SQL.
2. Keep point order as `(longitude, latitude)` in `ST_MakePoint`.
3. Cast to `geography` when you need meter-based distance/radius behavior.

## Indexing Strategy

Create GiST indexes on spatial columns:

```sql
CREATE INDEX IF NOT EXISTS idx_hubs_location_gist ON hubs USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_stores_location_gist ON stores USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_customers_location_gist ON customers USING GIST (location);
CREATE INDEX IF NOT EXISTS idx_trip_locations_location_gist ON trip_locations USING GIST (location);
```

For polygon geofence:

```sql
CREATE INDEX IF NOT EXISTS idx_zones_geofence_gist ON zones USING GIST (geofence);
```

## Architecture Options

### 1. Simple approach (small apps)

Use only numeric coordinates in Prisma:

```prisma
model Location {
  id        Int    @id @default(autoincrement())
  name      String
  latitude  Float
  longitude Float

  @@index([latitude, longitude])
}
```

Distance can be calculated in app code (Haversine) for low volume:

```ts
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(a));
}
```

### 2. Hybrid approach (production-friendly)

Keep both plain columns and PostGIS column:

```prisma
model Location {
  id        Int    @id @default(autoincrement())
  name      String
  latitude  Float
  longitude Float
  coords    Unsupported("geometry(Point, 4326)")
}
```

Benefits:

1. Prisma-friendly filters on regular fields
2. PostGIS performance for heavy geo queries
3. Safer migration path and flexibility

## Performance Rules

1. Use `ST_DWithin` to prefilter before `ST_Distance` sort.
2. Avoid app-side loops for nearest calculations.
3. Keep SRID consistent (`4326`).
4. Add non-spatial filters (`isActive`, `hubId`, `status`) before final ordering.
5. Monitor query plans with `EXPLAIN (ANALYZE, BUFFERS)`.

## Trade-offs

| Approach | Pros | Cons |
| --- | --- | --- |
| PostGIS | Fast, scalable, accurate geo operations | More raw SQL usage |
| Lat/Lng only | Simple and Prisma-native | Limited geospatial capability |
| Hybrid | Flexible and migration-safe | Extra schema and ops setup |

## Practical Guidance

1. Start simple for MVP if geo load is low.
2. Add PostGIS before large-scale nearest matching.
3. Always add spatial indexes before production traffic.
4. Do not run large distance loops in Node.
5. Avoid storing coordinates as JSON for query-heavy workloads.

## Validation and Data Quality

1. Validate input coordinates in DTO:
   - latitude `[-90, 90]`
   - longitude `[-180, 180]`
2. Reject empty/invalid points before DB writes.
3. Add migration checks for null/invalid coordinates before backfill.

## Security Notes

1. Always parameterize raw SQL values.
2. Do not interpolate untrusted SQL identifiers.
3. Keep spatial queries in service layer with strict input validation.

## Ops and Monitoring

Track:

1. p95 and p99 latency for nearest/geofence endpoints
2. row scan counts and index usage
3. slow query count for geospatial operations

Use troubleshooting checks from:

- `docs/operations/TROUBLESHOOTING.md`
- `docs/operations/ENV_AND_CONFIG.md` (`POSTGIS_ENABLED`)

## Rollout Checklist

1. Extension enabled in all environments
2. Spatial columns added and backfilled
3. Spatial indexes created
4. Feature flag tested (`POSTGIS_ENABLED=true/false`)
5. Result parity validated against legacy numeric logic
6. Load tested with realistic rider/store counts
