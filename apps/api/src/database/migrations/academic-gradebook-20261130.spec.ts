import { Db } from 'mongodb';
import { applyAcademicGradebookMigration } from './academic-gradebook-20261130';
describe('academic gradebook migration',()=>{
 const collections=new Map<string,{options?:Record<string,unknown>}>();
 const indexes:Array<{collection:string;options:Record<string,unknown>}>=[];
 const db={listCollections:jest.fn((filter:{name:string})=>({next:async()=>collections.get(filter.name)??null})),createCollection:jest.fn(async(name:string,options:Record<string,unknown>)=>{collections.set(name,{options});}),collection:jest.fn((name:string)=>({createIndex:async(_keys:Record<string,number>,options:Record<string,unknown>)=>{indexes.push({collection:name,options});}}))} as unknown as Db;
 beforeEach(()=>{collections.clear();indexes.length=0;jest.clearAllMocks();});
 it('creates strict tenant-scoped assessment and draft-entry collections with unique indexes',async()=>{await applyAcademicGradebookMigration(db);expect(collections.has('tenant_grade_assessments')).toBe(true);expect(collections.has('tenant_grade_entries')).toBe(true);expect(indexes).toHaveLength(4);expect(indexes.some(i=>i.collection==='tenant_grade_entries'&&i.options.unique===true)).toBe(true);});
 it('rejects pre-existing collections with validators that differ from the approved schema',async()=>{collections.set('tenant_grade_assessments',{options:{validator:{},validationLevel:'strict',validationAction:'error'}});await expect(applyAcademicGradebookMigration(db)).rejects.toThrow('exact strict validator');});
});
