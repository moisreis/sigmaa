import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import { pt } from '@payloadcms/translations/languages/pt'

import { Attendance } from './collections/Attendance'
import { AcademicPeriods } from './collections/AcademicPeriods'
import { Announcements } from './collections/Announcements'
import { Assessments } from './collections/Assessments'
import { AuditLogs } from './collections/AuditLogs'
import { Enrollments } from './collections/Enrollments'
import { Exams } from './collections/Exams'
import { Grades } from './collections/Grades'
import { Institutions } from './collections/Institutions'
import { Media } from './collections/Media'
import { Messages } from './collections/Messages'
import { Notifications } from './collections/Notifications'
import { Questions } from './collections/Questions'
import { TeachingAssignments } from './collections/TeachingAssignments'
import { SchoolClasses } from './collections/SchoolClasses'
import { Subjects } from './collections/Subject'
import { Users } from './collections/Users'
import { RiskAlerts } from './collections/RiskAlerts'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  i18n: {
    fallbackLanguage: 'pt',
    supportedLanguages: { pt },
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '· SIGMAA',
      icons: {
        icon: '/favicon.ico',
      },
    },
    components: {
      graphics: {
        Logo: '/src/components/graphics/Logo#default',
        Icon: '/src/components/graphics/Icon#default',
      },
      afterDashboard: ['/src/components/admin/RiskDashboard#default'],
    },
  },
  collections: [
    AcademicPeriods,
    Announcements,
    Attendance,
    Assessments,
    AuditLogs,
    Enrollments,
    Exams,
    Grades,
    Institutions,
    Media,
    Messages,
    Notifications,
    Questions,
    RiskAlerts,
    Users,
    TeachingAssignments,
    SchoolClasses,
    Subjects,
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    idType: 'uuid',
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
  }),
  sharp,
  plugins: [],
})
