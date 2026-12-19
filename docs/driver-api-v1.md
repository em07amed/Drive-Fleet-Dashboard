# Drive Fleet driver app API, v1 (draft, 2026-12-19)

Status: Auth, Config, consent and pairing are built (Drive-Fleet-Dashboard). Shifts, trips, telemetry, fault codes and heartbeat come next.

Proposed by the mobile thread for DRIVE-18. The backend thread owns the server side; change it here and tell the mobile thread.

- Base path: `/api/v1`. JSON, UTF-8. Request bodies over 1 KB may be sent with `Content-Encoding: gzip`.
- Times: epoch milliseconds (UTC) as numbers, field names end in `At` or are `t`.
- Ids made on the phone (device, shift, trip, batch, event) are UUID strings, so every write is safe to repeat.
- Ids made by the server (driver, company, vehicle) are numbers.
- Auth: `Authorization: Bearer <accessToken>` on everything except login and refresh.
- Errors (same body as the dashboard): `{"timestamp":"...","status":403,"error":"Forbidden","message":"DRIVER_DISABLED","fieldErrors":{...}}`.
  Switch on `status` + `message`: 401 = token expired/invalid (refresh, then sign in again), 403 `DRIVER_DISABLED` = stop tracking and sign out,
  401 `ACCOUNT_LOCKED` = too many wrong passwords (try later), 429 `TOO_MANY_ATTEMPTS`, 400 `fieldErrors` = field -> problem.
- Writes that repeat an id already stored answer `202 {"accepted":true,"duplicate":true}`; the phone treats that as sent.

## Auth
POST /auth/driver/login
  {"username":"ali","password":"...","device":{"id":"<install uuid>","model":"SM-A145F","os":"Android 14","appVersion":"build-57"}}
  200 {"accessToken":"...","refreshToken":"...","expiresIn":900,"driver":{"id":17,"name":"Ali"}}
  401 wrong user name or password (or message ACCOUNT_LOCKED) · 403 message DRIVER_DISABLED

POST /auth/driver/refresh   {"refreshToken":"..."} -> 200 same shape as login. Each refresh token works ONCE: keep the new one.
                            Using an old one again ends every session of the driver (401).
POST /auth/driver/logout    {"refreshToken":"..."} -> 204

## Config
GET /me/config -> 200
{"driver":{"id":17,"name":"Ali"},
 "company":{"id":3,"name":"Acme","speedLimitKmh":100,"speedLimitCityKmh":80,"timezone":"Africa/Cairo"},
 "vehicle":{"id":42,"plate":"ص ع 1234","fuelType":"PETROL|DIESEL","engineLitres":1.6,"adapterAddress":"00:1D:A5:68:98:8B"} | null,
 "shift":{"start":"08:00","end":"17:00","days":[6,7,1,2,3,4]} | null,   (ISO days 1=Mon..7=Sun, company timezone)
 "consent":{"version":"2026-12-19","accepted":false},
 "tracking":{"batchSeconds":5,"heartbeatSeconds":60,"tripEndStillSeconds":120}}

POST /consents {"version":"2026-12-19","acceptedAt":1766170000000} -> 204
POST /me/pair {"adapterAddress":"00:1D:A5:68:98:8B"} -> 200 vehicle object (as in config) | 404 message UNKNOWN_ADAPTER
  The driver is on that vehicle from now on (its previous driver is released).

## Shift and trips
POST  /shifts        {"id":"uuid","vehicleId":42,"startedAt":...} -> 202
PATCH /shifts/{id}   {"endedAt":...} -> 202
POST  /trips         {"id":"uuid","shiftId":"uuid","vehicleId":42,"startedAt":...} -> 202
PATCH /trips/{id}    {"endedAt":...,"meters":12345.6,"litres":1.23,"fuelMethod":"RATE|MAF|SPEED_DENSITY|NONE",
                      "maxKmh":96,"harshBrakes":1,"harshAccels":0,"overSpeedCount":2,"overSpeedSeconds":40,"idleSeconds":300,"score":87} -> 202

## Telemetry (every 5 s while a trip runs)
POST /telemetry/batch
{"batchId":"uuid","shiftId":"uuid","vehicleId":42,"tripId":"uuid"|null,
 "points":[{"t":...,"lat":30.0444,"lon":31.2357,"kmh":42.5,"acc":6.0,"hdg":181.0}],
 "obd":[{"t":...,"rpm":1850,"kmh":41,"coolantC":88,"volts":13.9,"lph":3.2,"fuelPct":61}],      (any field may be null)
 "events":[{"id":"uuid","type":"HARSH_BRAKE|HARSH_ACCEL|SPEEDING|IDLING|FAULT|TRACKING_GAP|CRASH","t":...,"lat":..,"lon":..,"value":14.2,"durationSeconds":null,"code":"P0301 (FAULT only)"}]}
-> 202 {"accepted":true,"duplicate":false}
Server rejects (422 message OUTSIDE_SHIFT) points when the shift is not open.

## Fault codes
POST /dtcs {"vehicleId":42,"t":...,"mil":true,"codes":[{"code":"P0301","firstSeenAt":...,"lastSeenAt":...,"cleared":false}]} -> 202

## Heartbeat (every 60 s during the shift, also parked)
POST /heartbeat
{"t":...,"shiftId":"uuid"|null,"vehicleId":42|null,"lat":..|null,"lon":..|null,
 "bluetooth":"CONNECTED|SEARCHING|OFF|NO_PERMISSION","gps":"OK|WEAK|OFF|NO_PERMISSION","batteryPct":78,"charging":true,
 "appVersion":"build-57","queueSize":3,"rejected":0}
-> 204

## Later (not in this first app PR)
POST /fuel-fillups (multipart: json + receipt photo)
