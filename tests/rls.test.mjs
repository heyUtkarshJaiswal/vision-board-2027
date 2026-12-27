import test from 'node:test';
import assert from 'node:assert/strict';
import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
test('two independent users, no anonymous access, revision-safe writes',async()=>{
 const db=new PGlite();
 try{
 const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
 await db.exec(`create role anon; create role authenticated; create schema auth;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql stable as $$ select current_setting('app.uid',true)::uuid $$;
 grant usage on schema auth to authenticated;`);
 const sql=readFileSync('supabase/setup.sql','utf8');
 await db.exec(sql);await db.exec(sql);
 await db.exec('set role anon');
 await assert.rejects(db.query('select * from public.vision_boards'),/permission denied/);
 await db.exec(`reset role; set role authenticated; set app.uid='${a}'`);
 await db.query("insert into public.vision_boards(state) values ('{}')");
 const write="update public.vision_boards set state='{}',revision=2 where revision=1 returning revision";
 assert.equal((await db.query(write)).rows.length,1);
 assert.equal((await db.query(write)).rows.length,0);
 await db.exec(`set app.uid='${b}'`);
 assert.equal((await db.query('select * from public.vision_boards')).rows.length,0);
 assert.equal((await db.query("update public.vision_boards set state='{}' returning *")).rows.length,0);
 await assert.rejects(db.query(`insert into public.vision_boards(user_id,state) values ('${a}','{}')`),/row-level security/);
 await db.query("insert into public.vision_boards(state) values ('{}')");
 assert.equal((await db.query('select user_id from public.vision_boards')).rows[0].user_id,b);
 }finally{await db.close()}
});
