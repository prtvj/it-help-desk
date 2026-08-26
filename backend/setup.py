from setuptools import setup, find_packages


setup(
    name="it-help-desk",
    version="1.0.0",
    description="IT Help Desk Management System",

    author="Vishwajeet Pratap",

    author_email="pratapvishwajeet4@gmail.com",

    packages=find_packages(
        include=["app", "app.*"]
    ),

    python_requires=">=3.10",
)