import * as SQLite from 'expo-sqlite';

export type StudentRecord = {
  name: string;
  className: string;
  section: string;
  schoolName: string;
  gender: 'Male' | 'Female';
  dob: string;
  bloodGroup: string;
  fatherName: string;
  motherName: string;
  parentContact: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  zip: string;
  emergencyContact: string;
  photoUri: string;
  latitude: number;
  longitude: number;
  locationLabel: string;
};

export type StudentListItem = {
  id: number;
  name: string;
  className: string;
  section: string;
  schoolName: string;
  photoUri: string;
};

export type StudentMapItem = {
  id: number;
  name: string;
  photoUri: string;
  latitude: number;
  longitude: number;
};

const db = SQLite.openDatabaseSync('student.db');

export async function initStudentDb() {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      name TEXT NOT NULL,
      class_name TEXT,
      section TEXT,
      school_name TEXT,
      gender TEXT,
      dob TEXT,
      blood_group TEXT,
      father_name TEXT,
      mother_name TEXT,
      parent_contact TEXT,
      address1 TEXT,
      address2 TEXT,
      city TEXT,
      state TEXT,
      zip TEXT,
      emergency_contact TEXT,
      photo_uri TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      location_label TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Ensure older DB gets the user_id column
  try {
    await db.execAsync(`ALTER TABLE students ADD COLUMN user_id INTEGER;`);
  } catch (e) {
    // ignore if column already exists or alter not supported
  }
}

export async function insertStudent(record: StudentRecord, userId?: number) {
  await db.runAsync(
    `INSERT INTO students (
      user_id, name, class_name, section, school_name, gender, dob, blood_group,
      father_name, mother_name, parent_contact, address1, address2, city, state, zip,
      emergency_contact, photo_uri, latitude, longitude, location_label, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId ?? null,
      record.name,
      record.className,
      record.section,
      record.schoolName,
      record.gender,
      record.dob,
      record.bloodGroup,
      record.fatherName,
      record.motherName,
      record.parentContact,
      record.address1,
      record.address2,
      record.city,
      record.state,
      record.zip,
      record.emergencyContact,
      record.photoUri,
      record.latitude,
      record.longitude,
      record.locationLabel,
      new Date().toISOString(),
    ]
  );
}

export async function getStudents(userId?: number): Promise<StudentListItem[]> {
  const rows = await db.getAllAsync<{
    id: number;
    name: string;
    class_name: string | null;
    section: string | null;
    school_name: string | null;
    photo_uri: string;
  }>(`SELECT id, name, class_name, section, school_name, photo_uri FROM students WHERE user_id = ? ORDER BY id DESC`, [userId ?? null]);

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    className: row.class_name ?? '',
    section: row.section ?? '',
    schoolName: row.school_name ?? '',
    photoUri: row.photo_uri,
  }));
}

export async function getStudentsForMap(userId?: number): Promise<StudentMapItem[]> {
  const rows = await db.getAllAsync<{
    id: number;
    name: string;
    photo_uri: string;
    latitude: number;
    longitude: number;
  }>(`SELECT id, name, photo_uri, latitude, longitude FROM students WHERE user_id = ? ORDER BY id DESC`, [userId ?? null]);

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    photoUri: row.photo_uri,
    latitude: row.latitude,
    longitude: row.longitude,
  }));
}
