import { types as utilTypes } from 'node:util';
export interface AcademicCalendarSettings { readonly yearStartMonth:number; readonly yearStartDay:number; readonly weekStartsOn:number; }
export interface LocalizationSettings { readonly locale:string; readonly timeZone:string; readonly currency:string; readonly academicCalendar:AcademicCalendarSettings; }
function dataRecord(value:unknown,fields:readonly string[]):Record<string,unknown>{
 if(typeof value!=='object'||value===null||Array.isArray(value)||utilTypes.isProxy(value))throw new TypeError('Localization settings must be plain data records.');
 try{
  const prototype=Object.getPrototypeOf(value);if(prototype!==Object.prototype&&prototype!==null)throw new TypeError('Localization settings must be plain data records.');
  const keys=Reflect.ownKeys(value);if(keys.length!==fields.length)throw new TypeError('Localization settings contain missing or unsupported fields.');
  const allowed=new Set(fields),result=Object.create(null) as Record<string,unknown>;
  for(const key of keys){if(typeof key!=='string'||!allowed.has(key))throw new TypeError('Localization settings contain unsupported fields.');
   const descriptor=Object.getOwnPropertyDescriptor(value,key);
   if(!descriptor||!descriptor.enumerable||!Object.prototype.hasOwnProperty.call(descriptor,'value'))throw new TypeError('Localization settings must contain enumerable data properties only.');
   result[key]=descriptor.value;
  }
  return result;
 }catch(error){if(error instanceof TypeError)throw error;throw new TypeError('Localization settings could not be safely inspected.');}
}
/** Normalize explicit tenant regional settings; never infer tenant rules from host/browser defaults. */
export function normalizeLocalizationSettings(input:unknown):LocalizationSettings{
 const value=dataRecord(input,['locale','timeZone','currency','academicCalendar']);
 if(typeof value.locale!=='string'||value.locale.trim()==='')throw new Error('A non-empty BCP 47 locale is required.');
 let canonicalLocale:string;
 try{const canonical=Intl.getCanonicalLocales(value.locale);if(canonical.length!==1)throw new Error();canonicalLocale=canonical[0];}
 catch{throw new Error('Locale must be a valid BCP 47 language tag.');}
 if(typeof value.timeZone!=='string'||value.timeZone.trim()==='')throw new Error('A time zone is required.');
 let timeZone:string;
 try{new Intl.DateTimeFormat('en',{timeZone:value.timeZone}).format(0);timeZone=value.timeZone;}
 catch{throw new Error('Time zone must be a supported IANA time zone.');}
 if(typeof value.currency!=='string'||!/^[A-Z]{3}$/.test(value.currency))throw new Error('Currency must be a three-letter uppercase ISO 4217 code.');
 try{
  const supported=(Intl as unknown as {supportedValuesOf?:(key:string)=>string[]}).supportedValuesOf;
  if(supported&&!supported('currency').includes(value.currency))throw new Error('Unsupported currency.');
  new Intl.NumberFormat('en',{style:'currency',currency:value.currency}).format(0);
 }catch{throw new Error('Currency must be supported by the runtime.');}
 const calendar=dataRecord(value.academicCalendar,['yearStartMonth','yearStartDay','weekStartsOn']);
 const {yearStartMonth,yearStartDay,weekStartsOn}=calendar;
 if(typeof yearStartMonth!=='number'||!Number.isInteger(yearStartMonth)||yearStartMonth<1||yearStartMonth>12)throw new Error('Academic year start month must be an integer from 1 to 12.');
 if(typeof yearStartDay!=='number'||!Number.isInteger(yearStartDay)||yearStartDay<1||yearStartDay>new Date(Date.UTC(2000,yearStartMonth,0)).getUTCDate())throw new Error('Academic year start day is invalid for the selected month.');
 if(typeof weekStartsOn!=='number'||!Number.isInteger(weekStartsOn)||weekStartsOn<0||weekStartsOn>6)throw new Error('Week start must be an integer from 0 (Sunday) to 6 (Saturday).');
 return Object.freeze({locale:canonicalLocale,timeZone,currency:value.currency,academicCalendar:Object.freeze({yearStartMonth,yearStartDay,weekStartsOn})});
}
