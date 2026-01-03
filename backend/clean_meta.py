import os
import shutil

def clean_dir(start_dir):
    for root, dirs, files in os.walk(start_dir):
        # Remove __pycache__ dirs
        if '__pycache__' in dirs:
            shutil.rmtree(os.path.join(root, '__pycache__'))
            dirs.remove('__pycache__')
            print(f"Removed __pycache__ in {root}")

        # Remove ._ files
        for file in files:
            if file.startswith('._'):
                full_path = os.path.join(root, file)
                try:
                    os.remove(full_path)
                    print(f"Removed {full_path}")
                except Exception as e:
                    print(f"Failed to remove {full_path}: {e}")

if __name__ == "__main__":
    print("Starting cleanup...")
    clean_dir('.')
    print("Cleanup finished.")
