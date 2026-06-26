/**
 * upload.js — One-off script to upload carpet images to Supabase
 *
 * Usage: node upload.js
 *
 * Reads ALL images from ./photos/{number}/ folders,
 * uploads them to the 'halilar' Supabase storage bucket,
 * inserts a record per carpet into 'halilar' table (cover image),
 * and inserts ALL images into 'hali_resimleri' table.
 *
 * Uses SUPABASE_SERVICE_ROLE_KEY to bypass RLS.
 */

import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ESM __dirname equivalent
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== Load env vars from .env.local =====
function loadEnv() {
  const envPath = path.join(__dirname, '.env.local');
  if (!fs.existsSync(envPath)) {
    console.error('❌ .env.local file not found!');
    process.exit(1);
  }
  const content = fs.readFileSync(envPath, 'utf-8');
  const vars = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim();
    vars[key] = value;
  }
  return vars;
}

const env = loadEnv();

const supabaseUrl = env.VITE_SUPABASE_URL;
const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not found in .env.local');
  process.exit(1);
}

// Initialize Supabase with service role key (bypasses RLS)
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  realtime: { transport: ws },
});

const PHOTOS_DIR = path.join(__dirname, 'photos');
const BUCKET_NAME = 'halilar';

// Supported image extensions
const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

function isImageFile(filename) {
  return IMAGE_EXTENSIONS.has(path.extname(filename).toLowerCase());
}

async function main() {
  console.log('🚀 Starting carpet image upload (ALL images)...\n');

  // Check if photos directory exists
  if (!fs.existsSync(PHOTOS_DIR)) {
    console.error(`❌ Photos directory not found: ${PHOTOS_DIR}`);
    process.exit(1);
  }

  // Clear existing data first
  console.log('🗑️  Clearing existing data...');
  await supabase.from('hali_resimleri').delete().neq('id', 0);
  await supabase.from('teklifler').delete().neq('id', 0);
  await supabase.from('halilar').delete().neq('id', 0);
  console.log('✅ Existing data cleared\n');

  // Get all numbered subdirectories
  const entries = fs.readdirSync(PHOTOS_DIR, { withFileTypes: true });
  const carpetFolders = entries
    .filter((e) => e.isDirectory() && /^\d+$/.test(e.name))
    .sort((a, b) => Number(a.name) - Number(b.name));

  console.log(`📁 Found ${carpetFolders.length} carpet folders\n`);

  let carpetSuccessCount = 0;
  let totalImagesUploaded = 0;
  let errorCount = 0;

  for (const folder of carpetFolders) {
    const folderPath = path.join(PHOTOS_DIR, folder.name);
    const files = fs.readdirSync(folderPath).filter(isImageFile);

    if (files.length === 0) {
      console.log(`⚠️  Folder ${folder.name}: No images found, skipping`);
      continue;
    }

    try {
      // Upload ALL images for this carpet
      const imageUrls = [];

      for (const file of files) {
        const localPath = path.join(folderPath, file);
        const storagePath = `carpet-${folder.name}/${file}`;

        const fileBuffer = fs.readFileSync(localPath);

        const { error: uploadError } = await supabase.storage
          .from(BUCKET_NAME)
          .upload(storagePath, fileBuffer, {
            contentType: 'image/jpeg',
            upsert: true,
          });

        if (uploadError) {
          throw new Error(`Upload failed for ${file}: ${uploadError.message}`);
        }

        const { data: urlData } = supabase.storage
          .from(BUCKET_NAME)
          .getPublicUrl(storagePath);

        imageUrls.push(urlData.publicUrl);
        totalImagesUploaded++;
      }

      // First image is the cover
      const coverUrl = imageUrls[0];

      // Insert into halilar table
      const { data: carpetData, error: insertError } = await supabase
        .from('halilar')
        .insert({ image_url: coverUrl })
        .select('id')
        .single();

      if (insertError) {
        throw new Error(`DB insert failed: ${insertError.message}`);
      }

      const carpetId = carpetData.id;

      // Insert ALL images into hali_resimleri table
      const imageRecords = imageUrls.map((url, idx) => ({
        hali_id: carpetId,
        image_url: url,
        is_cover: idx === 0,
      }));

      const { error: imagesInsertError } = await supabase
        .from('hali_resimleri')
        .insert(imageRecords);

      if (imagesInsertError) {
        throw new Error(`Images DB insert failed: ${imagesInsertError.message}`);
      }

      carpetSuccessCount++;
      console.log(`✅ Folder ${folder.name}: ${files.length} images uploaded (carpet ID: ${carpetId})`);
    } catch (err) {
      errorCount++;
      console.error(`❌ Folder ${folder.name}: Failed — ${err.message}`);
    }
  }

  console.log(`\n========================================`);
  console.log(`📊 Upload complete!`);
  console.log(`   🏷️  Carpets: ${carpetSuccessCount}`);
  console.log(`   📸 Images:  ${totalImagesUploaded}`);
  console.log(`   ❌ Errors:  ${errorCount}`);
  console.log(`========================================\n`);
}

main();
