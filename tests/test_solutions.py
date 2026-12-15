"""Semantic fixture tests for the authored SQL.

SQLite runs the queries with small MySQL function shims. DATE_SUB and
GROUP_CONCAT syntax is translated explicitly. These test semantics and edge
cases, not MySQL execution plans or HackerRank judge acceptance.
"""
import datetime
import json
import math
import re
import sqlite3
import unittest
from pathlib import Path

QUESTIONS = json.loads(Path('.study-test-solutions.json').read_text(encoding='utf-8'))

def adapt(sql):
    sql = re.sub(r'DATE_SUB\(Start_Date, INTERVAL rn DAY\)', "DATE(Start_Date, '-' || rn || ' days')", sql)
    sql = sql.replace("GROUP_CONCAT(n ORDER BY n SEPARATOR '&')", "GROUP_CONCAT(n, '&' ORDER BY n)")
    return sql

def connection(setup):
    db = sqlite3.connect(':memory:')
    db.create_function('CHAR_LENGTH', 1, len)
    db.create_function('FLOOR', 1, math.floor)
    db.create_function('REPEAT', 2, lambda s,n:s*int(n))
    db.create_function('MOD', 2, lambda a,b:a%b)
    db.create_function('DATEDIFF', 2, lambda a,b:(datetime.date.fromisoformat(a)-datetime.date.fromisoformat(b)).days)
    db.executescript(setup)
    return db

FIXTURES = {
'weather-observation-station-5': ("""
CREATE TABLE STATION(ID INT, CITY TEXT, STATE TEXT, LAT_N REAL, LONG_W REAL);
INSERT INTO STATION VALUES(1,'Birch','',0,0),(2,'Ash','',0,0),(3,'Elm','',0,0),(4,'Sequoia','',0,0),(5,'Redwood','',0,0);
""", [('Ash',3),('Redwood',7)]),
'binary-search-tree-1': ("""
CREATE TABLE BST(N INT,P INT);
INSERT INTO BST VALUES(5,NULL),(2,5),(8,5),(1,2),(3,2),(6,8),(9,8);
""", [(1,'Leaf'),(2,'Inner'),(3,'Leaf'),(5,'Root'),(6,'Leaf'),(8,'Inner'),(9,'Leaf')]),
'the-company': ("""
CREATE TABLE Company(company_code TEXT,founder TEXT);
CREATE TABLE Lead_Manager(lead_manager_code TEXT,company_code TEXT);
CREATE TABLE Senior_Manager(senior_manager_code TEXT,lead_manager_code TEXT,company_code TEXT);
CREATE TABLE Manager(manager_code TEXT,senior_manager_code TEXT,lead_manager_code TEXT,company_code TEXT);
CREATE TABLE Employee(employee_code TEXT,manager_code TEXT,senior_manager_code TEXT,lead_manager_code TEXT,company_code TEXT);
INSERT INTO Company VALUES('C_2','Cal'),('C_1','Ada'),('C_1','Ada'),('C_10','Bea');
INSERT INTO Lead_Manager VALUES('L1','C_1'),('L1','C_1'),('L2','C_2');
INSERT INTO Senior_Manager VALUES('S1','L1','C_1'),('S2','L1','C_1');
INSERT INTO Manager VALUES('M1','S1','L1','C_1');
INSERT INTO Employee VALUES('E1','M1','S1','L1','C_1'),('E2','M1','S1','L1','C_1'),('E2','M1','S1','L1','C_1');
""", [('C_1','Ada',1,2,1,2),('C_10','Bea',0,0,0,0),('C_2','Cal',1,0,0,0)]),
'weather-observation-station-20': ("""
CREATE TABLE STATION(ID INT,CITY TEXT,STATE TEXT,LAT_N REAL,LONG_W REAL);
INSERT INTO STATION VALUES(1,'','',10,0),(2,'','',20,0),(3,'','',30,0),(4,'','',40,0);
""", [(25.0,)]),
'the-report': ("""
CREATE TABLE Students(ID INT,Name TEXT,Marks INT);
CREATE TABLE Grades(Grade INT,Min_Mark INT,Max_Mark INT);
INSERT INTO Grades VALUES(10,90,100),(9,80,89),(8,70,79),(7,60,69),(6,50,59);
INSERT INTO Students VALUES(1,'Zoe',99),(2,'Bea',79),(3,'Ada',78),(4,'Cal',69),(5,'Dan',61),(6,'Eve',55),(7,'Fay',80);
""", [('Zoe',10,99),('Fay',9,80),('Ada',8,78),('Bea',8,79),(None,7,61),(None,7,69),(None,6,55)]),
'full-score': ("""
CREATE TABLE Hackers(hacker_id INT,name TEXT);
CREATE TABLE Difficulty(difficulty_level INT,score INT);
CREATE TABLE Challenges(challenge_id INT,hacker_id INT,difficulty_level INT);
CREATE TABLE Submissions(submission_id INT,hacker_id INT,challenge_id INT,score INT);
INSERT INTO Hackers VALUES(1,'Ada'),(2,'Bea'),(3,'Cal');
INSERT INTO Difficulty VALUES(1,50),(2,100);
INSERT INTO Challenges VALUES(10,3,1),(20,3,2),(30,1,1);
INSERT INTO Submissions VALUES(1,1,10,50),(2,1,10,50),(3,1,20,100),(4,2,10,50),(5,2,20,100),(6,3,10,50),(7,3,10,50),(8,3,20,90);
""", [(1,'Ada'),(2,'Bea')]),
'harry-potter-and-wands': ("""
CREATE TABLE Wands(id INT,code INT,coins_needed INT,power INT);
CREATE TABLE Wands_Property(code INT,age INT,is_evil INT);
INSERT INTO Wands_Property VALUES(1,20,0),(2,40,0),(3,90,1);
INSERT INTO Wands VALUES(1,1,50,8),(2,1,30,8),(3,3,1,10),(4,2,40,8),(5,2,40,8),(6,1,10,7);
""", [(4,40,40,8),(5,40,40,8),(2,20,30,8),(6,20,10,7)]),
'challenges': ("""
CREATE TABLE Hackers(hacker_id INT,name TEXT);
CREATE TABLE Challenges(challenge_id INT,hacker_id INT);
INSERT INTO Hackers VALUES(1,'Ada'),(2,'Bea'),(3,'Cal'),(4,'Dan'),(5,'Eve'),(6,'Fay');
INSERT INTO Challenges VALUES(1,1),(2,1),(3,1),(4,1),(5,1),(6,2),(7,2),(8,2),(9,2),(10,2),(11,3),(12,3),(13,3),(14,4),(15,4),(16,5),(17,5);
""", [(1,'Ada',5),(2,'Bea',5),(3,'Cal',3)]),
'contest-leaderboard': ("""
CREATE TABLE Hackers(hacker_id INT,name TEXT);
CREATE TABLE Submissions(submission_id INT,hacker_id INT,challenge_id INT,score INT);
INSERT INTO Hackers VALUES(1,'Ada'),(2,'Bea'),(3,'Cal');
INSERT INTO Submissions VALUES(1,1,10,20),(2,1,10,80),(3,1,20,30),(4,2,10,0),(5,3,10,55),(6,3,20,55);
""", [(1,'Ada',110),(3,'Cal',110)]),
'sql-projects': ("""
CREATE TABLE Projects(Task_ID INT,Start_Date TEXT,End_Date TEXT);
INSERT INTO Projects VALUES(3,'2020-01-06','2020-01-07'),(2,'2020-01-02','2020-01-03'),(1,'2020-01-01','2020-01-02'),(4,'2020-01-09','2020-01-10');
""", [('2020-01-06','2020-01-07'),('2020-01-09','2020-01-10'),('2020-01-01','2020-01-03')]),
'placements': ("""
CREATE TABLE Students(ID INT,Name TEXT);
CREATE TABLE Friends(ID INT,Friend_ID INT);
CREATE TABLE Packages(ID INT,Salary REAL);
INSERT INTO Students VALUES(1,'Ada'),(2,'Bea'),(3,'Cal'),(4,'Dan');
INSERT INTO Friends VALUES(1,2),(2,3),(3,1),(4,3);
INSERT INTO Packages VALUES(1,10),(2,15),(3,12),(4,9);
""", [('Dan',),('Ada',)]),
'symmetric-pairs': ("""
CREATE TABLE Functions(X INT,Y INT);
INSERT INTO Functions VALUES(1,2),(1,2),(2,1),(3,3),(4,4),(4,4),(7,8),(9,10),(10,9),(10,9);
""", [(1,2),(4,4),(9,10)]),
'interviews': ("""
CREATE TABLE Contests(contest_id INT,hacker_id INT,name TEXT);
CREATE TABLE Colleges(college_id INT,contest_id INT);
CREATE TABLE Challenges(challenge_id INT,college_id INT);
CREATE TABLE Submission_Stats(challenge_id INT,total_submissions INT,total_accepted_submissions INT);
CREATE TABLE View_Stats(challenge_id INT,total_views INT,total_unique_views INT);
INSERT INTO Contests VALUES(1,7,'Ada'),(2,8,'Bea'),(3,9,'Cal'),(4,10,'Dan');
INSERT INTO Colleges VALUES(10,1),(20,2),(30,3),(40,1),(50,4);
INSERT INTO Challenges VALUES(100,10),(200,20),(300,30),(400,40),(500,50);
INSERT INTO Submission_Stats VALUES(100,3,2),(100,4,1),(300,0,0),(400,2,1);
INSERT INTO View_Stats VALUES(100,5,4),(100,8,6),(200,3,2),(300,0,0),(500,0,5);
""", [(1,7,'Ada',9,4,13,10),(2,8,'Bea',0,0,3,2),(4,10,'Dan',0,0,0,5)]),
'15-days-of-learning-sql': ("""
CREATE TABLE Hackers(hacker_id INT,name TEXT);
CREATE TABLE Submissions(submission_date TEXT,submission_id INT,hacker_id INT,score INT);
INSERT INTO Hackers VALUES(1,'Ada'),(2,'Bea'),(3,'Cal');
INSERT INTO Submissions VALUES('2016-03-01',1,1,0),('2016-03-01',2,2,0),('2016-03-02',3,1,0),('2016-03-02',4,3,0),('2016-03-02',5,3,0),('2016-03-03',6,1,0),('2016-03-03',7,2,0),('2016-03-03',8,2,0),('2016-03-03',9,2,0),('2016-03-04',10,2,0),('2016-02-28',11,3,0),('2016-03-16',12,1,0);
""", [('2016-03-01',2,1,'Ada'),('2016-03-02',1,3,'Cal'),('2016-03-03',1,2,'Bea'),('2016-03-04',0,2,'Bea')]),
'draw-the-triangle-1': ('', [(' '.join(['*']*n),) for n in range(20,0,-1)]),
'draw-the-triangle-2': ('', [(' '.join(['*']*n),) for n in range(1,21)]),
'print-prime-numbers': ('', [('&'.join(str(n) for n in range(2,1001) if all(n%d for d in range(2,math.isqrt(n)+1))),)])
}

class Solutions(unittest.TestCase):
    def test_every_evolving_query_snapshot_executes(self):
        snapshots = 0
        for q in QUESTIONS:
            setup, _ = FIXTURES[q['id']]
            for kind in ['typical', 'optimized']:
                for index, step in enumerate(q[kind]['steps']):
                    if not step.get('code'):
                        continue
                    with self.subTest(problem=q['id'], approach=kind, step=index+1):
                        db=connection(setup)
                        for statement in adapt(step['code']).split(';'):
                            if statement.strip() and not statement.strip().upper().startswith('SET SESSION'):
                                db.execute(statement).fetchall()
                        db.close()
                        snapshots += 1
        self.assertGreaterEqual(snapshots,150)

    def check_query(self,q,setup,expected):
        for kind in ['typical','optimized']:
            with self.subTest(problem=q['id'],approach=kind):
                db = connection(setup)
                result=[]
                for statement in adapt(q[kind]['code']).split(';'):
                    if statement.strip():
                        result.extend(db.execute(statement).fetchall())
                self.assertEqual(result,expected)
                db.close()

    def test_all_34_approaches(self):
        self.assertEqual(len(QUESTIONS),17)
        self.assertEqual(sum(q['level']=='Advanced' for q in QUESTIONS),4)
        for q in QUESTIONS:
            self.check_query(q,*FIXTURES[q['id']])

    def test_single_city_preserves_two_rows(self):
        q=QUESTIONS[0]
        self.check_query(q,"CREATE TABLE STATION(CITY TEXT); INSERT INTO STATION VALUES('Ash');",[('Ash',3),('Ash',3)])

    def test_single_root(self):
        q=QUESTIONS[1]
        self.check_query(q,'CREATE TABLE BST(N INT,P INT); INSERT INTO BST VALUES(7,NULL);',[(7,'Root')])

    def test_odd_median_with_duplicates(self):
        q=QUESTIONS[3]
        self.check_query(q,'CREATE TABLE STATION(ID INT,LAT_N REAL); INSERT INTO STATION VALUES(1,10),(2,20),(3,20),(4,30),(5,100);',[(20.0,)])

if __name__=='__main__':
    unittest.main(verbosity=2)
