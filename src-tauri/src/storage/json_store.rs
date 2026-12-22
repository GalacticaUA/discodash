use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

use serde::Serialize;
use serde::de::DeserializeOwned;

use crate::error::{AppError, AppResult};

/// Reads and validates a JSON file into a typed value.
pub fn read_json<T>(path: &Path) -> AppResult<T>
where
    T: DeserializeOwned,
{
    let content = fs::read_to_string(path).map_err(|source| AppError::ReadFile {
        path: path.to_path_buf(),
        source,
    })?;

    serde_json::from_str(&content).map_err(|source| AppError::ParseJson {
        path: path.to_path_buf(),
        source,
    })
}

/// Writes JSON atomically (temp file + rename) to avoid partial/corrupted files.
pub fn write_json_atomic<T>(path: &Path, value: &T) -> AppResult<()>
where
    T: Serialize,
{
    let parent = path.parent().ok_or_else(|| AppError::WriteFile {
        path: path.to_path_buf(),
        source: std::io::Error::other("path has no parent directory"),
    })?;

    fs::create_dir_all(parent).map_err(|source| AppError::CreateDir {
        path: parent.to_path_buf(),
        source,
    })?;

    let payload = serde_json::to_vec_pretty(value).map_err(|source| AppError::SerializeJson {
        path: path.to_path_buf(),
        source,
    })?;

    let temp_path = temp_path_for(path);
    let mut temp_file = fs::File::create(&temp_path).map_err(|source| AppError::WriteFile {
        path: temp_path.clone(),
        source,
    })?;

    temp_file
        .write_all(&payload)
        .and_then(|()| temp_file.write_all(b"\n"))
        .and_then(|()| temp_file.sync_all())
        .map_err(|source| AppError::WriteFile {
            path: temp_path.clone(),
            source,
        })?;

    drop(temp_file);

    replace_file(&temp_path, path)?;
    Ok(())
}

/// Ensures a JSON file exists. If missing, writes the provided default value.
pub fn ensure_json_file<T>(path: &Path, default_value: &T) -> AppResult<()>
where
    T: Serialize,
{
    if path.exists() {
        return Ok(());
    }
    write_json_atomic(path, default_value)
}

fn temp_path_for(path: &Path) -> PathBuf {
    let file_name = path
        .file_name()
        .and_then(|name| name.to_str())
        .unwrap_or("data.json");
    path.with_file_name(format!("{file_name}.tmp"))
}

fn replace_file(temp_path: &Path, target_path: &Path) -> AppResult<()> {
    // On Windows, rename fails if the target exists. Remove target first.
    if target_path.exists() {
        fs::remove_file(target_path).map_err(|source| AppError::PersistFile {
            path: target_path.to_path_buf(),
            source,
        })?;
    }

    fs::rename(temp_path, target_path).map_err(|source| AppError::PersistFile {
        path: target_path.to_path_buf(),
        source,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde::{Deserialize, Serialize};
    use tempfile::tempdir;

    #[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
    struct Sample {
        name: String,
        value: u32,
    }

    #[test]
    fn write_and_read_round_trip() {
        let dir = tempdir().expect("temp dir");
        let path = dir.path().join("sample.json");
        let sample = Sample {
            name: "hookstudio".to_string(),
            value: 1,
        };

        write_json_atomic(&path, &sample).expect("write should succeed");
        let loaded: Sample = read_json(&path).expect("read should succeed");

        assert_eq!(loaded, sample);
    }

    #[test]
    fn ensure_json_file_creates_missing_file() {
        let dir = tempdir().expect("temp dir");
        let path = dir.path().join("defaults.json");
        let sample = Sample {
            name: "default".to_string(),
            value: 7,
        };

        ensure_json_file(&path, &sample).expect("ensure should create file");
        ensure_json_file(&path, &Sample { name: "x".into(), value: 0 }).expect("second ensure ok");

        let loaded: Sample = read_json(&path).expect("read should succeed");
        assert_eq!(loaded, sample);
    }
}
