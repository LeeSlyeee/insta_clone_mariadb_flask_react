import os
import shutil
import time

def force_clean(start_dir):
    print(f"Scanning {start_dir}...")
    for root, dirs, files in os.walk(start_dir):
        if '__pycache__' in dirs:
            shutil.rmtree(os.path.join(root, '__pycache__'))
            print(f"Removed __pycache__ in {root}")
            dirs.remove('__pycache__')

        for file in files:
            if file.startswith('._') or 'add_email_column' in file: # Remove the problematic migration file too
                full_path = os.path.join(root, file)
                try:
                    os.remove(full_path)
                    print(f"Removed {full_path}")
                except OSError as e:
                    print(f"Error removing {full_path}: {e}")

    # Verify
    print("\nVerification (Listing versions dir):")
    versions_dir = os.path.join(start_dir, 'versions')
    if os.path.exists(versions_dir):
        for f in os.listdir(versions_dir):
            print(f" - {f}")

if __name__ == "__main__":
    force_clean('migrations')
